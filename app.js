const byId = id => document.getElementById(id);
const labels = { planned: 'Unwatched', next: 'Unwatched', watching: 'In progress', done: 'Complete' };

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function episodeText(season) {
  return season.episodes == null ? season.watched + ' episodes watched' :
    season.watched + ' / ' + season.episodes + ' episodes watched';
}

function showProgress(id, season) {
  const area = byId(id);
  area.textContent = episodeText(season);
  if (season.episodes > 0) {
    if (id === 'episodes') area.replaceChildren(element('strong', season.watched), element('small', ' / ' + season.episodes + ' episodes'));
    const progress = document.createElement('progress');
    progress.max = season.episodes;
    progress.value = season.watched;
    progress.setAttribute('aria-label', id === 'assembly' ? 'Workbench assembly' : 'Season episodes');
    area.append(progress);
    if (id === 'episodes') countUp(area.querySelector('strong'), progress, season.watched);
  }
}

// The roll-call number and its bar count up from zero when the page loads (skipped for reduced motion).
function countUp(number, bar, to) {
  if (!(to > 1) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = performance.now(), duration = 800;
  const tick = now => {
    const t = Math.min(1, (now - start) / duration);
    const value = Math.round(to * (1 - (1 - t) ** 3));
    number.textContent = value;
    bar.value = value;
    if (t < 1) requestAnimationFrame(tick);
  };
  number.textContent = 0;
  bar.value = 0;
  requestAnimationFrame(tick);
}

function rememberInstalled(seasons) {
  try {
    localStorage.setItem('sentai-hq:installed:' + dataFile, JSON.stringify(seasons.map(s => s.id)));
    return true;
  } catch {
    return false;
  }
}

function installationsSinceLastVisit(completed) {
  let seen;
  try {
    seen = JSON.parse(localStorage.getItem('sentai-hq:installed:' + dataFile));
  } catch {
    // A missing or unreadable snapshot starts a fresh visit.
  }
  if (!Array.isArray(seen) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    rememberInstalled(completed);
    return [];
  }
  const previouslyInstalled = completed.filter(s => seen.includes(s.id));
  if (!rememberInstalled(previouslyInstalled)) return [];
  return completed.filter(s => !seen.includes(s.id));
}

async function installKey(turn, job, slot) {
  const well = byId('keywell');
  const bounds = well.getBoundingClientRect();
  const lip = well.nextElementSibling.getBoundingClientRect();
  const depth = Math.max(0, lip.top - bounds.top - bounds.height * .55);
  well.style.clipPath = `inset(-100% -100% ${bounds.bottom - lip.top}px)`;
  const press = turn.key.animate([{translate: '0 0'}, {translate: `0 ${depth}px`}],
    {duration: 340, easing: 'ease-out', fill: 'forwards'});
  await press.finished;
  await turn.play({seat: false, onSeal: () => job.outline()});
  await job.fly(turn.sealPoint(byId('stage')));
  byId('lamp').classList.add('lit');
  byId('lamp').animate([{background: '#ffe589'}, {background: '#8fe7b0'}], 420);
  await turn.key.animate([{translate: `0 ${depth}px`}, {translate: '0 0'}], 200).finished;
  press.cancel();
  well.style.clipPath = '';
  turn.key.getAnimations().forEach(a => a.cancel());
  const home = slot.firstElementChild.getBoundingClientRect();
  const key = turn.key.getBoundingClientRect();
  const dx = home.left + home.width / 2 - key.left - key.width / 2;
  const dy = home.top + home.height / 2 - key.top - key.height / 2;
  turn.key.style.transformOrigin = 'center';
  await turn.key.animate([{transform: 'none'}, {transform: 'translateY(-12px)', offset: .2},
    {transform: `translate(${dx}px,${dy}px) scale(${home.height / key.height})`}],
    {duration: 480, easing: 'ease-in-out', fill: 'forwards'}).finished;
}

// The ranking order is the rating: one list per kind, best first, each with Axel's one-line note.
function showRanking(listId, ids, items, empty) {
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

function showHQ({seasons, specials = [], current, rankings = [], special_rankings = []}) {
  showRanking('rank-seasons', rankings, seasons, 'No season ranked yet. Rank one once you finish it.');
  showRanking('rank-specials', special_rankings, specials, 'No movie or special ranked yet.');
  const active = seasons.find(s => s.status === 'watching') ?? seasons.find(s => s.status === 'next')
    ?? seasons.find(s => s.status !== 'done');
  const era = active?.era ?? 'Reiwa';
  document.documentElement.dataset.era = era;
  byId('season-meta').textContent = active ? active.year + ' / ' + era : era;
  byId('active').textContent = active?.short ?? active?.title ?? 'Watch-through complete';
  byId('active').title = active?.title ?? '';
  if (active) {
    showProgress('episodes', active);
    showProgress('assembly', active);
  }
  const currentSpecial = specials.find(s => s.id === current?.id);
  const done = specials.filter(s => s.status === 'done').length;
  byId('specials').textContent = 'Specials · ' + done + ' / ' + specials.length + ' complete'
    + (currentSpecial ? ' · Current: ' + currentSpecial.title : '');
  showLogButton(seasons, specials, current);
  const completed = seasons.filter(s => s.status === 'done');
  const pending = installationsSinceLastVisit(completed);
  let selected = active ?? seasons[seasons.length - 1];
  const number = season => seasons.indexOf(season) + 1;
  const partName = season => SentaiRobot.parts[number(season) - 1].name;
  const accent = SentaiHangar.ERAS[era].accent;
  const installed = new Set(completed.filter(s => !pending.includes(s)).map(number));
  const rack = byId('keys');
  const slotOf = season => rack.children[number(season) - 1];
  const well = byId('keywell');

  // Widen the bay to the panel's shape so it fills wide screens; the robot stays centred at full height.
  let lastScene = null;
  function bayWidth() {
    const box = byId('robot');
    const height = parseFloat(getComputedStyle(box.firstElementChild || box).height) || box.clientHeight;
    return height ? Math.max(400, 560 * box.clientWidth / height) : 400;
  }
  function scene(parts, highlight) {
    lastScene = [parts, highlight];
    const width = bayWidth();
    byId('robot').innerHTML = SentaiHangar.scene(era, [...parts], { highlight }, { width });
    // the first render sizes the box; draw once more if the panel turned out wider than that
    const fitted = bayWidth();
    if (Math.abs(fitted - width) > 8) byId('robot').innerHTML = SentaiHangar.scene(era, [...parts], { highlight }, { width: fitted });
    byId('installed').textContent = installed.size + ' / ' + seasons.length + ' installed';
  }

  function showBench() {
    const working = active?.status === 'watching' ? active : null;
    well.replaceChildren();
    byId('tray').replaceChildren();
    byId('part').textContent = active ? partName(active) : 'Robot online';
    if (!working) return;
    const after = working.enamel_episode != null && working.watched >= working.enamel_episode;
    well.innerHTML = SentaiKeys.renderKey(working.id, after ? 'after' : 'before');
    const tray = byId('tray');
    tray.innerHTML = SentaiRobot.render([number(working)], { cradle: false });
    const svg = tray.firstElementChild;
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

  function centerSlot(slot) {
    rack.scrollLeft = slot.offsetLeft - (rack.clientWidth - slot.offsetWidth) / 2;
  }

  // Plays the key turn and part install for each season in list. preview: a replay or a ?preview= link,
  // which changes nothing: the rack slot and the robot go back to their real state once the landing ends.
  async function playInstallations(list = pending, {preview = false} = {}) {
    if (!list.length || rack.inert) return;
    rack.inert = byId('log-next').inert = true;
    byId('panel').hidden = true;
    try {
      for (const season of list) {
        const slot = slotOf(season);
        const realKey = slot.firstElementChild.innerHTML;
        const realLabel = slot.querySelector('small').textContent;
        if (preview) {
          slot.firstElementChild.innerHTML = SentaiKeys.renderKey(season.id, 'empty');
          slot.querySelector('small').textContent = 'Installing…';
        }
        centerSlot(slot);
        const n = number(season);
        scene([...installed, n]);
        byId('tray').replaceChildren();
        byId('part').textContent = 'Installing ' + partName(season);
        byId('assembly').hidden = true;
        const turn = SentaiKeyTurn.mount(well, season.id, {accent});
        const job = SentaiInstall.create({stage: byId('stage'), robot: byId('robot').querySelector('[data-robot]'), part: n, bench: byId('tray'), accent,
          flight: SentaiKeyTurn.themes[season.id]?.flight});
        try {
          await installKey(turn, job, slot);
        } catch (error) {
          console.warn('Showing completed installation without animation.', error);
          job.done();
          byId('lamp').classList.add('lit');
        } finally {
          job.destroy();
          well.style.clipPath = '';
        }
        if (!preview) {
          installed.add(n);
          rememberInstalled(completed.filter(s => installed.has(number(s))));
        }
        slot.firstElementChild.innerHTML = SentaiKeys.renderKey(season.id, 'after');
        slot.querySelector('small').textContent = labels.done;
        well.replaceChildren();
        await job.landingFinished;
        if (preview) {
          slot.firstElementChild.innerHTML = realKey;
          slot.querySelector('small').textContent = realLabel;
        }
      }
    } finally {
      rack.inert = byId('log-next').inert = false;
      byId('assembly').hidden = false;
      scene(installed);
      showBench();
      centerSlot(slotOf(selected));
    }
  }

  function select(season) {
    for (const button of rack.children) button.setAttribute('aria-pressed', String(button.value === season.id));
    selected = season;
    scene(installed, installed.has(number(season)) ? number(season) : null);
    const details = byId('details');
    // Year, era, status and rank as chips; status and rank chips are coloured by data-kind.
    const chip = (text, kind) => {
      const node = element('span', text);
      node.className = 'chip';
      if (kind) node.dataset.kind = kind;
      return node;
    };
    const chips = element('div', '');
    chips.className = 'chips';
    chips.append(chip(season.year), chip(season.era), chip(labels[season.status], season.status));
    const rank = rankings.indexOf(season.id);
    if (rank >= 0) chips.append(chip('Rank #' + (rank + 1), 'rank'));
    details.replaceChildren(element('h3', season.title), chips);
    const watched = element('div', '');
    watched.className = 'detail-progress';
    watched.append(element('p', episodeText(season)));
    if (season.episodes > 0) {
      const bar = document.createElement('progress');
      bar.max = season.episodes;
      bar.value = season.watched;
      bar.setAttribute('aria-label', 'Episodes watched in ' + (season.short ?? season.title));
      watched.append(bar);
    }
    const part = element('p', '');
    part.className = 'detail-part';
    part.append(element('span', 'Robot part'), element('strong', partName(season)));
    details.append(watched, part);
    // Every season can show its key turn and part install: a replay once installed, a preview before.
    const replay = element('button', installed.has(number(season)) ? 'Replay install' : 'Preview install');
    replay.type = 'button';
    replay.className = 'console-btn replay';
    replay.onclick = () => playInstallations([season], {preview: true}).then(() => slotOf(season).focus({preventScroll: true}));
    details.append(replay);
    details.append(element('h4', 'Specials'));
    const related = specials.filter(s => s.after === season.id);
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
  seasons.forEach((s, i) => {
    const button = document.createElement('button');
    button.value = s.id;
    button.dataset.status = s.status;
    const legend = s.status === 'watching' ? 'In progress · On workbench' : labels[s.status];
    const key = element('div', '');
    key.className = 'rack-key';
    key.setAttribute('aria-hidden', 'true');
    key.innerHTML = SentaiKeys.renderKey(s.id, installed.has(i + 1) ? 'after' : 'empty');
    button.append(key, element('span', s.short ?? s.title), element('small', pending.includes(s) ? 'Installing…' : legend));
    button.addEventListener('click', () => {
      select(s);
      byId('panel').hidden = false;
      byId('close').focus({preventScroll: true});
      if (matchMedia('(max-width: 740px)').matches) byId('stage').scrollIntoView({block: 'start'});
    });
    byId('keys').append(button);
  });
  function closeDetails() {
    byId('panel').hidden = true;
    slotOf(selected).focus({preventScroll: true});
  }
  byId('close').onclick = closeDetails;
  let resizing;
  addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => { if (!rack.inert && lastScene) scene(...lastScene); }, 150);
  });
  byId('panel').onkeydown = event => { if (event.key === 'Escape') closeDetails(); };
  byId('loading').hidden = true;
  byId('hq').hidden = false;
  select(selected);
  centerSlot(slotOf(selected));
  showBench();
  byId('lamp').classList.toggle('lit', installed.size > 0);
  // ?preview=<season id> plays that season's install on the real HQ once, after any real ones.
  const preview = seasons.find(s => s.id === previewId);
  return playInstallations().then(() => preview && playInstallations([preview], {preview: true}));
}

// Logging: the button opens a pre-filled GitHub issue; .github/workflows/log-from-issue.yml applies it
// with tools/log.mjs. Titles are idempotent ("episode <id> <n>", "special <id>"), so a double tap is harmless.
const REPO = 'axelono/sentai-watch-log';
function showLogButton(seasons, specials, current) {
  const button = byId('log-next');
  const season = seasons.find(s => s.id === current?.id);
  const special = specials.find(s => s.id === current?.id);
  let command = null, label = null;
  if (season && season.status !== 'done' && Number.isInteger(season.episodes)) {
    const n = season.watched + 1;
    command = 'episode ' + season.id + ' ' + n;
    label = 'Log episode ' + n + ' of ' + (season.short ?? season.title);
  } else if (special && special.status !== 'done') {
    command = 'special ' + special.id;
    label = 'Mark watched: ' + special.title;
  }
  if (!command) { button.hidden = true; return; }
  if (dataFile !== 'data/sentai.json') {
    // Sample data: show the same button, inactive, so the layout matches the real page
    button.removeAttribute('href');
    button.setAttribute('aria-disabled', 'true');
    button.title = 'Logging is off on the sample page';
    button.textContent = label + ' · sample';
    button.hidden = false;
    return;
  }
  const body = 'Submit this issue to log it. The watch-log bot updates the log, then closes the issue.';
  button.href = 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent('log: ' + command)
    + '&body=' + encodeURIComponent(body);
  button.textContent = label;
  button.hidden = false;
}

const params = new URLSearchParams(location.search);
const dataFile = params.has('sample') ? 'data/sample.json' : 'data/sentai.json';
const previewId = params.get('preview');
if (dataFile === 'data/sample.json') {
  document.title = 'SAMPLE · ' + document.title;
  document.querySelector('header span').textContent = 'Sample data · not real progress';
}
if (previewId) document.querySelector('header span').textContent += ' · Install preview';
fetch(dataFile).then(response => {
  if (!response.ok) throw new Error('Watch log unavailable');
  return response.json();
}).then(showHQ).catch(() => { byId('loading').textContent = 'Could not load the watch log. Refresh to try again.'; });
