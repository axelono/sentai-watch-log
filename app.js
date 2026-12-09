const byId = id => document.getElementById(id);
const labels = { planned: 'Unwatched', next: 'Unwatched', watching: 'In progress', done: 'Complete' };

// Coordinates describe one side of the original assembly drawing, mirrored at x = 0.
// Each broadcast-order season installs one layer, from the frame through the final lights.
const assemblies = [
  ['Spine', '0,58 10,62 8,115 0,122'],
  ['Hip frame', '0,113 26,108 30,124 14,136 0,128'],
  ['Leg frame', '15,129 29,124 36,194 22,196'],
  ['Foot frame', '22,192 38,189 48,205 17,205'],
  ['Chest frame', '0,56 36,51 43,66 24,93 0,101'],
  ['Shoulder joint', '34,51 49,49 56,62 45,75 34,69'],
  ['Arm frame', '46,68 56,65 65,111 55,118'],
  ['Hand frame', '54,116 66,109 71,125 60,135 52,129'],
  ['Head frame', '0,25 14,30 13,47 5,56 0,55'],
  ['Chest plating', '0,61 31,55 30,71 8,81 0,77'],
  ['Shoulder shells', '34,50 54,43 66,60 48,66'],
  ['Hip guards', '4,104 23,98 32,125 13,123'],
  ['Thigh guards', '16,131 30,128 34,152 22,157'],
  ['Shin plates', '19,162 35,154 42,189 25,194'],
  ['Boot shells', '22,193 39,187 52,202 47,206 17,204'],
  ['Forearm guards', '50,87 64,80 72,108 54,117'],
  ['Helmet shell', '0,21 15,28 17,42 10,46 8,34 0,32'],
  ['Core casing', '0,78 14,73 12,88 0,94'],
  ['Collar', '0,54 12,48 25,52 17,57'],
  ['Knee caps', '19,154 29,148 38,156 30,166 21,163'],
  ['Waist belt', '0,99 19,94 22,103 0,109'],
  ['Chest vents', '14,63 28,59 23,68 13,71'],
  ['Thruster pack', '56,47 65,38 70,65 62,78'],
  ['Heel jets', '38,179 46,176 48,189 41,192'],
  ['Wrist cuffs', '54,109 71,101 73,109 56,117'],
  ['Face guard', '0,41 10,38 9,48 0,53'],
  ['Crown fins', '3,27 19,13 14,31 6,35'],
  ['Sensors', '1,34 13,31 10,37 2,39'],
  ['Shoulder trim', '38,50 54,46 59,51 43,55'],
  ['Chest crest', '0,63 16,58 10,66 0,72'],
  ['Elbow caps', '48,80 59,75 64,83 53,89'],
  ['Hip trim', '15,107 23,104 26,114 19,112'],
  ['Shin rails', '24,169 30,165 36,186 30,187'],
  ['Boot trim', '23,197 39,193 42,197 22,201'],
  ['Knuckle plates', '58,120 68,114 69,121 61,126'],
  ['Aerials', '15,30 22,16 19,37 15,40'],
  ['Core lens', '0,81 8,78 7,85 0,89'],
  ['Gauntlet stripes', '55,92 64,88 66,92 57,97'],
  ['Chest markings', '18,75 30,68 24,77 15,81'],
  ['Helmet finish', '0,23 6,25 3,31 0,32'],
  ['Ignition lights', '0,82 4,80 4,84 0,86']
];

function drawRobot(seasons, active, selected, pending, lockProgress = 0) {
  const canvas = byId('robot');
  const ctx = canvas.getContext('2d');
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const installing = pending[0];
  const installed = seasons.filter(s => s.status === 'done').length - pending.length;
  byId('installed').textContent = installed + ' / ' + seasons.length + ' installed';
  canvas.setAttribute('aria-label', 'HQ robot assembly drawing, ' + installed + ' contributions installed');
  ctx.setTransform(2, 0, 0, 2, 340, 0);
  ctx.clearRect(-170, 0, 340, 220);
  const hasHighlight = selected?.status === 'done' && !pending.includes(selected);
  const highlight = new Path2D();
  const workpiece = new Path2D();
  const heights = [];
  for (const [index, [, outline]] of assemblies.entries()) {
    const season = seasons[index];
    const built = season.status === 'done' && !pending.includes(season);
    for (const side of [-1, 1]) {
      const path = new Path2D();
      outline.split(' ').forEach((point, i) => {
        const [x, y] = point.split(',').map(Number);
        if (seasons[index] === active) heights.push(y);
        if (i === 0) path.moveTo(x * side, y);
        else path.lineTo(x * side, y);
      });
      path.closePath();
      if (seasons[index] === active) workpiece.addPath(path);
      if (built && season === selected) highlight.addPath(path);
      ctx.save();
      if (hasHighlight && built && season !== selected) ctx.globalAlpha = 0.45;
      ctx.fillStyle = built ? ['#778f91', '#a6b6ac', accent][index % 3] : 'rgba(128,158,159,0.055)';
      ctx.fill(path);
      ctx.lineWidth = built ? 1.2 : 0.65;
      ctx.strokeStyle = built ? '#eeeee1' : '#88a4a5';
      ctx.stroke(path);
      ctx.restore();
      if (season === installing && lockProgress > 0) {
        ctx.save();
        ctx.translate(0, -16 * (1 - lockProgress));
        ctx.globalAlpha = lockProgress;
        ctx.fillStyle = accent;
        ctx.fill(path);
        ctx.restore();
      }
    }
  }
  if (hasHighlight) {
    ctx.fillStyle = accent;
    ctx.fill(highlight);
    ctx.strokeStyle = '#142126';
    ctx.lineWidth = 2;
    ctx.stroke(highlight);
    canvas.setAttribute('aria-label', canvas.getAttribute('aria-label') + '. Highlighted: '
      + assemblies[seasons.indexOf(selected)][0]);
  }
  if (!active) return;
  ctx.save();
  if (active.episodes > 0) {
    const bottom = Math.max(...heights);
    const height = (bottom - Math.min(...heights)) * active.watched / active.episodes;
    ctx.save();
    ctx.clip(workpiece);
    ctx.fillStyle = accent;
    ctx.fillRect(-170, bottom - height, 340, height);
    ctx.restore();
  }
  ctx.setLineDash([2, 1]);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.4;
  ctx.stroke(workpiece);
  ctx.restore();
  canvas.setAttribute('aria-label', canvas.getAttribute('aria-label') + '. Outlined workpiece: '
    + assemblies[seasons.indexOf(active)][0] + ', ' + episodeText(active));
}

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

// Fit the installed contribution's profile onto the workbench mat.
function drawBenchPart(seasons, season) {
  const canvas = byId('part-drawing');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!season) return;
  const points = assemblies[seasons.indexOf(season)][1].split(' ').map(pair => pair.split(',').map(Number));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const height = Math.max(...ys) - top;
  const width = Math.max(...xs) - left;
  const scale = Math.min(150 / width, 92 / height);
  ctx.save();
  ctx.translate((canvas.width - width * scale) / 2, (canvas.height - height * scale) / 2);
  ctx.scale(scale, scale);
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x - left, y - top);
  ctx.closePath();
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  ctx.lineWidth = 2 / scale;
  ctx.stroke();
  if (season.episodes > 0) {
    ctx.clip();
    ctx.fillStyle = ctx.strokeStyle;
    const filled = height * season.watched / season.episodes;
    ctx.fillRect(0, height - filled, width, filled);
  }
  ctx.restore();
}

function episodeText(season) {
  return season.episodes == null ? season.watched + ' episodes watched' :
    season.watched + ' / ' + season.episodes + ' episodes watched';
}

function showProgress(id, season) {
  const area = byId(id);
  area.textContent = episodeText(season);
  if (season.episodes > 0) {
    const progress = document.createElement('progress');
    progress.max = season.episodes;
    progress.value = season.watched;
    progress.setAttribute('aria-label', id === 'assembly' ? 'Workbench assembly' : 'Season episodes');
    area.append(progress);
  }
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

function showHQ({seasons, specials = [], current, rankings = []}) {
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
  let lockProgress = 0;

  function renderSocket(season) {
    const socket = byId('socket');
    socket.replaceChildren();
    socket.setAttribute('aria-label', season ? (season.short ?? season.title) + ' key in workbench socket' : 'Empty workbench socket');
    if (season) socket.append(keyShape(season, seasons.indexOf(season), 'working'));
  }

  async function playInstallations() {
    function setAwaiting(season, awaiting) {
      const button = byId('keys').children[seasons.indexOf(season)];
      button.classList.toggle('awaiting', awaiting);
      button.querySelector('small').textContent = awaiting ? 'Installing…' : labels.done;
    }
    for (const season of pending) setAwaiting(season, true);
    while (pending.length) {
      const season = pending[0];
      renderSocket(season);
      drawBenchPart(seasons, season);
      byId('part').textContent = 'Installing ' + assemblies[seasons.indexOf(season)][0];
      byId('assembly').classList.add('installing');
      await byId('socket').firstChild.animate(
        [{ transform: 'rotate(0deg)' }, { transform: 'rotate(65deg)' }],
        { duration: 420, fill: 'forwards' }
      ).finished;
      await new Promise(resolve => {
        const start = performance.now();
        function frame(now) {
          lockProgress = Math.min(1, (now - start) / 360);
          drawRobot(seasons, active, selected, pending, lockProgress);
          if (lockProgress < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
      setAwaiting(season, false);
      pending.shift();
      if (!rememberInstalled(completed.filter(s => !pending.includes(s)))) {
        for (const remaining of pending) setAwaiting(remaining, false);
        pending.length = 0;
      }
      lockProgress = 0;
      drawRobot(seasons, active, selected, pending);
    }
    drawBenchPart(seasons, active);
    renderSocket(active?.status === 'watching' ? active : null);
    byId('assembly').classList.remove('installing');
    byId('part').textContent = active ? assemblies[seasons.indexOf(active)][0] : 'Robot online';
  }

  function select(season) {
    for (const button of byId('keys').children) {
      button.setAttribute('aria-pressed', String(button.value === season.id));
    }
    selected = season;
    drawRobot(seasons, active, selected, pending, lockProgress);
    const details = byId('details');
    details.replaceChildren(element('h3', season.title), element('p', [season.year, season.era, labels[season.status]].join(' · ')),
      element('p', episodeText(season)));
    const rank = rankings.indexOf(season.id);
    if (rank >= 0) details.append(element('p', 'Rank #' + (rank + 1)));
    if (season.rating != null) details.append(element('p', 'Rating · ' + season.rating));
    details.append(element('h4', 'Specials'));
    const related = specials.filter(s => s.after === season.id);
    if (!related.length) details.append(element('p', 'No specials logged for this season.'));
    else {
      const list = document.createElement('ul');
      for (const s of related) {
        const placement = s.after_episode == null ? 'After season' : 'After episode ' + s.after_episode;
        list.append(element('li', [s.title, placement, labels[s.status]].join(' · ')));
      }
      details.append(list);
    }
  }
  seasons.forEach((s, i) => {
    const button = document.createElement('button');
    button.value = s.id;
    button.dataset.status = s.status;
    const legend = s.status === 'watching' ? 'In progress · On workbench' : labels[s.status];
    button.append(keyShape(s, i, s.status), element('span', s.short ?? s.title), element('small', legend));
    button.addEventListener('click', () => {
      select(s);
      if (matchMedia('(max-width: 740px)').matches) {
        byId('robot').closest('figure').scrollIntoView({
          block: 'nearest',
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
        });
      }
    });
    byId('keys').append(button);
  });
  select(active ?? seasons[seasons.length - 1]);
  byId('loading').hidden = true;
  byId('hq').hidden = false;
  const rack = byId('keys');
  const slot = rack.children[seasons.indexOf(selected)];
  rack.scrollLeft = slot.offsetLeft - (rack.clientWidth - slot.offsetWidth) / 2;
  rack.scrollTop = slot.offsetTop - 8;
  return playInstallations();
}

// Logging: the button opens a pre-filled GitHub issue; .github/workflows/log-from-issue.yml applies it
// with tools/log.py. Titles are idempotent ("episode <id> <n>", "special <id>"), so a double tap is harmless.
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
  if (!command || dataFile !== 'data/sentai.json') { button.hidden = true; return; }
  const body = 'Submit this issue to log it. The watch-log bot updates the log, then closes the issue.';
  button.href = 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent('log: ' + command)
    + '&body=' + encodeURIComponent(body);
  button.textContent = label;
  button.hidden = false;
}

const dataFile = new URLSearchParams(location.search).has('sample') ? 'data/sample.json' : 'data/sentai.json';
if (dataFile === 'data/sample.json') {
  document.title = 'SAMPLE · ' + document.title;
  document.querySelector('header span').textContent = 'Sample data · not real progress';
}
fetch(dataFile).then(response => {
  if (!response.ok) throw new Error('Watch log unavailable');
  return response.json();
}).then(showHQ).catch(() => { byId('loading').textContent = 'Could not load the watch log. Refresh to try again.'; });
