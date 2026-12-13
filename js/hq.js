// The HQ controller: works out the HQ's state from the watch log, builds the rack, and wires up
// season selection, the details panel and the install animations.
import { byId } from './dom.js';
import { dataFile, installationsSinceLastVisit, previewId } from './storage.js';
import { labels, keyLabel, showProgress, showRanking, renderScene, renderBench, rackSlot, renderDetails } from './view.js';
import { showLogButton } from './log-button.js';
import { createInstaller } from './animations.js';

export function showHQ({seasons, specials = [], current, rankings = [], special_rankings = []}) {
  showRanking('rank-seasons', rankings, seasons, 'No season ranked yet. Rank one once you finish it.');
  showRanking('rank-specials', special_rankings, specials, 'No movie or special ranked yet.');
  const active = seasons.find(s => s.status === 'watching') ?? seasons.find(s => s.status === 'next')
    ?? seasons.find(s => s.status !== 'done');
  const art = byId('roll-scene');
  const sceneIds = ['denziman', 'sunvulcan', 'kakuranger'];
  function showScenery(id) {
    if (sceneIds.includes(id)) {
      art.querySelector('image').setAttribute('href', 'assets/roll-call/' + id + '.svg');
      art.dataset.season = id;
    } else {
      delete art.dataset.season;
      art.querySelector('image').removeAttribute('href');
    }
  }
  showScenery(active?.id);
  if (dataFile === 'data/sample.json') {
    const choice = byId('scene-choice');
    if (!sceneIds.includes(active?.id)) choice.add(new Option('Current season', ''));
    for (const season of seasons.filter(s => sceneIds.includes(s.id))) {
      choice.add(new Option(season.short ?? season.title, season.id));
    }
    choice.value = art.dataset.season ?? '';
    choice.onchange = () => showScenery(choice.value);
    byId('scene-control').hidden = false;
  }
  const switches = document.querySelectorAll('.rank-switch button');
  for (const control of switches) control.onclick = () => {
    for (const button of switches) {
      button.setAttribute('aria-pressed', String(button === control));
      byId(button.getAttribute('aria-controls')).hidden = button !== control;
    }
  };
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
  for (const [id, direction] of [['rack-prev', -1], ['rack-next', 1]]) {
    byId(id).onclick = () => rack.scrollBy({left: direction * rack.clientWidth, behavior: 'instant'});
  }
  const slotOf = season => rack.children[number(season) - 1];

  let lastScene = null;
  function scene(parts, highlight) {
    lastScene = [parts, highlight];
    renderScene(era, parts, highlight);
    byId('installed').textContent = installed.size + ' / ' + seasons.length + ' installed';
  }
  const showBench = () => renderBench(active, number, partName);
  function centerSlot(slot) {
    rack.scrollLeft = slot.offsetLeft - (rack.clientWidth - slot.offsetWidth) / 2;
  }
  const playInstallations = createInstaller({rack, pending, completed, installed, accent, doneLabel: labels.done,
    number, partName, keyLabel, slotOf, scene, showBench, centerSlot, selected: () => selected});

  function select(season) {
    for (const button of rack.children) button.setAttribute('aria-pressed', String(button.value === season.id));
    selected = season;
    SentaiKeyTurn.preload([season.id]);
    scene(installed, installed.has(number(season)) ? number(season) : null);
    renderDetails(season, {
      installed: installed.has(number(season)),
      rank: rankings.indexOf(season.id),
      partName: partName(season),
      related: specials.filter(s => s.after === season.id),
      onReplay: () => playInstallations([season], {preview: true}).then(() => slotOf(season).focus({preventScroll: true})),
    });
  }
  seasons.forEach((s, i) => {
    const button = rackSlot(s, {installed: installed.has(i + 1), installing: pending.includes(s)});
    button.addEventListener('click', () => {
      select(s);
      byId('panel').hidden = false;
      byId('close').focus({preventScroll: true});
      if (matchMedia('(max-width: 740px)').matches) byId('stage').scrollIntoView({block: 'start'});
    });
    rack.append(button);
  });
  function closeDetails() {
    byId('panel').hidden = true;
    slotOf(selected).focus({preventScroll: true});
  }
  byId('close').onclick = closeDetails;
  byId('panel').onkeydown = event => { if (event.key === 'Escape') closeDetails(); };
  let resizing;
  addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => { if (!rack.inert && lastScene) scene(...lastScene); }, 150);
  });

  byId('loading').hidden = true;
  byId('hq').hidden = false;
  select(selected);
  centerSlot(slotOf(selected));
  showBench();
  byId('lamp').classList.toggle('lit', installed.size > 0);
  // ?preview=<season id> plays that season's install on the real HQ once, after any real ones.
  const preview = seasons.find(s => s.id === previewId);
  // The keys likely to play on this visit: the ones installing now, a ?preview= one and the season being watched.
  SentaiKeyTurn.preload([...pending, preview, active].filter(Boolean).map(s => s.id));
  return playInstallations().then(() => preview && playInstallations([preview], {preview: true}));
}
