// The HQ controller: works out the HQ's state from the watch log, builds the rack, and wires up
// season selection, the details panel and the install animations.
import { byId } from './dom.js';
import { dataFile, installationsSinceLastVisit, previewId, remodelPreview } from './storage.js';
import { labels, keyLabel, showProgress, showRanking, renderScene, renderBench, rackSlot, renderDetails } from './view.js';
import { showLogButton } from './log-button.js';
import { createInstaller } from './animations.js';
import { SCENES, showScene } from './scenes.js';

export function showHQ({seasons, specials = [], current, rankings = [], special_rankings = []}) {
  showRanking('rank-seasons', rankings, seasons, 'No season ranked yet. Rank one once you finish it.');
  showRanking('rank-specials', special_rankings, specials, 'No movie or special ranked yet.');
  const active = seasons.find(s => s.status === 'watching') ?? seasons.find(s => s.status === 'next')
    ?? seasons.find(s => s.status !== 'done');
  if (dataFile === 'data/sample.json') {
    const choice = byId('scene-choice');
    if (!SCENES.has(active?.id)) choice.add(new Option('Current season', ''));
    for (const season of seasons.filter(s => SCENES.has(s.id))) {
      choice.add(new Option(season.short ?? season.title, season.id));
    }
    choice.value = SCENES.has(active?.id) ? active.id : '';
    choice.onchange = () => showScene(byId('scene'), seasons.find(s => s.id === choice.value));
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
  showScene(byId('scene'), active);
  if (active) {
    showProgress('episodes', active);
    showProgress('assembly', active);
  }
  const currentSpecial = specials.find(s => s.id === current?.id);
  const done = specials.filter(s => s.status === 'done').length;
  byId('specials').textContent = 'Specials · ' + done + ' / ' + specials.length + ' complete'
    + (currentSpecial ? ' · Current: ' + currentSpecial.title : '');
  showLogButton(seasons, specials, current);

  // The launch season (Zenkaiger, DESIGN.md "The ending") installs no part: its key launches the finished robot, and it
  // counts as complete only once the specials watched after it are done too, since it fires when the log is finished.
  const finished = s => s.status === 'done' && (!s.launch || specials.filter(x => x.after === s.id).every(x => x.status === 'done'));
  const completed = seasons.filter(finished);
  const pending = installationsSinceLastVisit(completed);
  let selected = active ?? seasons[seasons.length - 1];
  const parts = seasons.filter(s => !s.launch);
  const number = season => season.launch ? null : parts.indexOf(season) + 1;
  const partName = season => season.launch ? 'Launch' : SentaiRobot.parts[number(season) - 1].name;
  const accent = SentaiHangar.ERAS[era].accent;
  const installed = new Set(completed.filter(s => !pending.includes(s) && !s.launch).map(number));
  // launched: the robot stands outside (Axel's pick for after the launch); preview flips it only while one plays
  const state = {launched: completed.some(s => s.launch && !pending.includes(s))};
  const isDone = season => season.launch ? state.launched : installed.has(number(season));
  const rack = byId('keys');
  for (const [id, direction] of [['rack-prev', -1], ['rack-next', 1]]) {
    byId(id).onclick = () => rack.scrollBy({left: direction * rack.clientWidth, behavior: 'instant'});
  }
  const slotOf = season => rack.children[seasons.indexOf(season)];

  // The rooms behind the page (js/base/), told about everything they show.
  let base = null, quiet = false;
  // Every tenth key adds a wing (js/base/wings.js). wings: how many have had their opening; a new one waits for it.
  const wingsFor = n => Math.min(4, Math.floor(n / 10));
  let wings = wingsFor(installed.size), pretend = 0;
  const baseState = () => ({era, done: installed.size, grown: pretend || (wingsFor(installed.size) > wings ? wings * 10 + 9 : installed.size), parts: parts.length, next: parts.findIndex(s => !installed.has(number(s))) + 1 || parts.length + 1,
    launched: state.launched, active, seasons, specials, rankings, specialRankings: special_rankings, isDone});
  let lastScene = null;
  function scene(list, highlight) {
    lastScene = [list, highlight];
    renderScene(era, list, highlight, state.launched);
    byId('installed').textContent = installed.size + ' / ' + parts.length + ' installed' + (state.launched ? ' · launched' : '');
    base?.update(baseState());
  }
  // The openings owed since the last one (js/base/remodel.js). Without the base, or with reduced motion, wings just appear.
  async function openWings(hold) {
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    while (wings < wingsFor(installed.size)) {
      const open = () => { wings++; base?.update(baseState()); }, before = wings;
      if (base && motion) await base.remodel({wing: wings, hold, before: open}).catch(error => console.error(error));
      if (wings === before) open();
    }
  }
  const showBench = () => renderBench(active, number, partName, installed.size > 0);
  function centerSlot(slot) {
    rack.scrollLeft = slot.offsetLeft - (rack.clientWidth - slot.offsetWidth) / 2;
  }
  const playInstallations = createInstaller({rack, pending, completed, installed, state, accent, doneLabel: labels.done,
    number, partName, keyLabel, slotOf, scene, showBench, centerSlot, selected: () => selected,
    // the rooms hold still behind a key's animation, and take the key down to the vault once it has ended
    quiet: on => { quiet = on; base?.quiet(on); }, sendOff: () => base?.sendOff, openWings});

  function select(season) {
    for (const button of rack.children) button.setAttribute('aria-pressed', String(button.value === season.id));
    selected = season;
    SentaiKeyTurn.preload([season.id]);
    scene(installed, !season.launch && installed.has(number(season)) ? number(season) : null);
    renderDetails(season, {
      installed: isDone(season),
      launch: !!season.launch,
      rank: rankings.indexOf(season.id),
      partName: partName(season),
      related: specials.filter(s => s.after === season.id),
      onReplay: () => playInstallations([season], {preview: true}).then(() => slotOf(season).focus({preventScroll: true})),
    });
  }
  seasons.forEach((s, i) => {
    const button = rackSlot(s, {installed: isDone(s), installing: pending.includes(s)});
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
  const opened = import('./base/main.js').then(async m => { await m.open(baseState()); base = m; m.quiet(quiet); }).catch(error => console.error('The base did not open.', error));
  // ?preview=<season id> plays that season's install on the real HQ once, after any real ones; ?remodel= opens a wing.
  const preview = seasons.find(s => s.id === previewId);
  // The keys likely to play on this visit: the ones installing now, a ?preview= one and the season being watched.
  SentaiKeyTurn.preload([...pending, preview, active].filter(Boolean).map(s => s.id));
  return playInstallations().then(() => preview && playInstallations([preview], {preview: true})).then(() => remodelPreview && opened.then(async () => {
    pretend = remodelPreview - 1;
    base?.update(baseState());
    const show = () => { pretend = remodelPreview; base?.update(baseState()); };
    if (base && !matchMedia('(prefers-reduced-motion: reduce)').matches) await base.remodel({wing: remodelPreview / 10 - 1, before: show}); else show();
  }));
}
