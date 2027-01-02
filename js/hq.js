// The HQ controller: works out the HQ's state from the watch log, builds the rack, and wires up
// season selection, the details panel and the install animations.
import { byId } from './dom.js';
import { dataFile, installationsSinceLastVisit, previewId, remodelPreview, hangarPreview, sampleEpisode, sampleRanking, sampleBook, sampleFilms } from './storage.js';
import { labels, keyLabel, showTally, tuneScreen, showProgress, renderScene, renderBench, rackSlot, renderDetails } from './view.js';
import { showRanking } from './trophies.js';
import { layBook, bookInVault } from './logbook.js';
import { hangClock } from './clock.js';
import { setUpRoom, dressRoom } from './room.js';
import { showLogButton } from './log-button.js';
import { changeFilm, showFilms } from './films.js';
import { allSettled } from './films-out.js';
import { createInstaller } from './animations.js';
import { SCENES, showScene } from './scenes.js';
import { PREMISES } from './premises.js';
import { scene as skippable } from './skip.js';
import { STAGES, GROWS, stageOf } from './base/looks.js';
import { dressScreen } from './base/screen-set.js';
import { clearLook } from './base/first-look.js';
import { piecesOn, asked } from './holidays.js';

// Halloween's own files are asked for early, and in October only, so the base opens dressed. Three Kings' on its two days.
const today = piecesOn(asked(location.search) ?? new Date()), early = (rel, href, more) => document.head.append(Object.assign(document.createElement('link'), { rel, ...more, href }));
if (today.has('boots') || today.has('gifts')) for (const name of ['kings', 'kings-art']) early('modulepreload', `js/base/${name}.js`);
if (today.has('spooky')) {
  for (const name of ['spooky', 'spooky-cells', 'spooky-cut', 'spooky-events']) early('modulepreload', `js/base/${name}.js`);
  for (const name of ['props', 'bones']) early('preload', `assets/base/spooky-${name}.webp`, { as: 'image' });
}

export function showHQ({seasons, specials = [], current, rankings = [], special_rankings = []}) {
  if (sampleBook) { sampleBook(seasons, specials); current = {id: seasons.find(s => s.status === 'watching')?.id}; }
  if (sampleRanking) rankings = sampleRanking(rankings, seasons);
  showRanking('rank-seasons', rankings, seasons, 'No season ranked yet. Rank one once you finish it.');
  showRanking('rank-specials', special_rankings, specials, 'No movie or special ranked yet.');
  if (sampleEpisode !== null) { const s = seasons.find(s => s.status === 'watching'); if (s) s.watched = Math.min(sampleEpisode, s.episodes - 1); }
  const active = seasons.find(s => s.status === 'watching') ?? seasons.find(s => s.status === 'next')
    ?? seasons.find(s => s.status !== 'done');
  if (sampleFilms && active) specials = [...specials.filter(film => film.status === 'done'), ...sampleFilms(active)];
  if (dataFile === 'data/sample.json') {
    const choice = byId('scene-choice');
    if (!SCENES.has(active?.id)) choice.add(new Option('Current season', ''));
    for (const season of seasons.filter(s => SCENES.has(s.id))) {
      choice.add(new Option(season.short ?? season.title, season.id));
    }
    choice.value = SCENES.has(active?.id) ? active.id : '';
    choice.onchange = () => {
      const season = seasons.find(s => s.id === choice.value);
      showSeason(season ?? active);
    };
    byId('scene-control').hidden = false;
  }
  const switches = document.querySelectorAll('.rank-switch button');
  for (const control of switches) control.onclick = () => {
    for (const button of switches) {
      button.setAttribute('aria-pressed', String(button === control));
      byId(button.getAttribute('aria-controls')).hidden = button !== control;
    }
  };
  // the roll-call's name, premise, drawing and colours; the sample page can put any season on it
  const showSeason = season => {
    byId('season-meta').textContent = season ? season.year + ' / ' + season.era : 'All seasons watched';
    byId('active').textContent = season?.short ?? season?.title ?? 'Watch-through complete';
    byId('active').title = season?.title ?? '';
    byId('premise').textContent = PREMISES[season?.id] ?? '';
    byId('premise').hidden = !season;
    tuneScreen(season);
    showScene(byId('scene'), season);
  };
  showSeason(active);
  showTally(seasons, dataFile === 'data/sample.json');
  if (active) {
    showProgress('episodes', active);
    showProgress('assembly', active);
  }
  showFilms(seasons, specials);
  showLogButton(seasons, specials, current);

  // The launch season (Zenkaiger, DESIGN.md "The ending") installs no part: its key launches the finished robot, and it
  // counts as complete only once every film is watched too, since it fires when the log is finished.
  const finished = s => s.status === 'done' && (!s.launch || allSettled(specials));
  const completed = seasons.filter(finished);
  const pending = installationsSinceLastVisit(completed);
  // the book of the season being watched, or of one just finished until its key takes it down to the vault
  const reading = active?.status === 'watching' ? active : pending.at(-1) ?? null;
  // it lies in the crew room, beside the clock and the photos of the finished seasons
  setUpRoom(() => seasons.filter(isDone));
  layBook(reading, seasons.indexOf(reading) + 1);
  hangClock(reading, seasons);
  let selected = active ?? seasons[seasons.length - 1];
  const parts = seasons.filter(s => !s.launch);
  const number = season => season.launch ? null : parts.indexOf(season) + 1;
  const partName = season => season.launch ? 'Launch' : SentaiRobot.parts[number(season) - 1].name;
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
  // The base grows with the finished seasons: at 5, 15, 25 and 35 the hangar is rebuilt (js/base/looks.js), at 10, 20, 30
  // and 40 a wing goes up beside it (js/base/wings.js). opened: how many of those have had their opening; a new one waits
  // for its own, and until then the base stays as it was one season earlier. pretend: a size asked for by
  // ?remodel= or ?hangar=, and made() the parts it would have.
  const GROWTH = [5, 10, 15, 20, 25, 30, 35, 40], openedBy = n => GROWTH.filter(m => n >= m).length;
  let opened = openedBy(installed.size), pretend = hangarPreview;
  const grown = () => pretend ?? (openedBy(installed.size) > opened ? GROWTH[opened] - 1 : installed.size);
  const accent = STAGES[stageOf(grown())].accent;
  const made = () => pretend === null ? installed : new Set(parts.slice(0, pretend).map(number));
  // the part being made: its number and how many episodes of work are in it
  const working = () => active?.status === 'watching' && !active.launch ? {n: number(active), watched: active.watched, episodes: active.episodes} : null;
  const baseState = () => ({done: made().size, grown: grown(), parts: parts.length, next: parts.findIndex(s => !made().has(number(s))) + 1 || parts.length + 1,
    launched: state.launched, active, work: working(), seasons, specials, rankings, specialRankings: special_rankings, isDone});
  // a book or a photo can be open inside the crew room: closing it is not the end of the quiet
  addEventListener('sentai:book', ({detail}) => { quiet = detail || !!document.querySelector('dialog[open]'); base?.quiet(quiet); });
  let lastScene = null;
  function scene(list, highlight) {
    lastScene = [list, highlight];
    const stage = stageOf(grown());
    document.documentElement.dataset.stage = stage;
    dressRoom(stage);
    renderScene(STAGES[stage], pretend === null ? list : new Set([...made(), ...parts.filter(s => s.id === previewId).map(number)]), highlight, state.launched);
    byId('installed').textContent = made().size + ' / ' + parts.length + ' installed' + (state.launched ? ' · launched' : '');
    base?.update(baseState());
  }
  const again = () => scene(...lastScene);
  // Plays the opening of the milestone at n finished seasons; before() puts it on the page while the doors are shut.
  function openingOf(n, hold, before) {
    const over = skippable('Skip opening'), stage = GROWS.indexOf(n);
    return (stage > 0 ? base.upgrade({stage, hold, before}) : base.remodel({wing: n / 10 - 1, hold, before})).catch(error => console.error(error)).finally(over);
  }
  // The openings owed since the last one. Without the base, or with reduced motion, what is new just appears.
  async function openWings(hold) {
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    while (opened < openedBy(installed.size)) {
      const open = () => { opened++; again(); }, before = opened;
      if (base && motion) await openingOf(GROWTH[opened], hold, open);
      if (opened === before) open();
    }
  }
  const showBench = () => renderBench(active, number, partName, installed.size > 0);
  // An episode was logged: the crew does its share of the part, close up on the workbench and in the hangar behind it.
  if (dataFile === 'data/sample.json') addEventListener('sentai:sample-log', () => { if (!working() || active.watched >= active.episodes - 1) return; active.watched++; showProgress('assembly', active); dispatchEvent(new CustomEvent('sentai:logged', {detail: active})); });
  addEventListener('sentai:logged', ({detail}) => { showFilms(seasons, specials); if (detail !== active) return; base?.update(baseState()); base?.work(detail.watched - 1); });
  function centerSlot(slot) {
    rack.scrollLeft = slot.offsetLeft - (rack.clientWidth - slot.offsetWidth) / 2;
  }
  const playInstallations = createInstaller({rack, pending, completed, installed, state, accent, doneLabel: labels.done,
    number, partName, keyLabel, slotOf, scene, showBench, centerSlot, selected: () => selected,
    // the rooms hold still behind a key's animation, and take the key down to the vault once it has ended
    quiet: on => { quiet = on; base?.quiet(on); }, sendOff: () => base?.sendOff, openWings, hideDetails: () => hideDetails()});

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
      // a finished season's logbook went down to the vault with its key
      logbook: season.status === 'done' && isDone(season) ? bookInVault(season, seasons.indexOf(season) + 1, () => { if (panel.hidden) openDetails(); byId('details').querySelector('.vault-book')?.focus({preventScroll: true}); }) : null,
      onFilm: (film, verb, say) => changeFilm(film, verb, say, seasons, specials),
      canBringBack: !(seasons.every(s => s.status === 'done') && allSettled(specials)), // not once the robot has launched
      onReplay: () => playInstallations([season], {preview: true}).then(() => slotOf(season).focus({preventScroll: true})),
    });
  }
  seasons.forEach((s, i) => {
    const button = rackSlot(s, {installed: isDone(s), installing: pending.includes(s)});
    button.addEventListener('click', () => {
      select(s);
      openDetails();
    });
    rack.append(button);
  });
  addEventListener('sentai:details', ({detail}) => { select(detail); openDetails(); }); // from the films that were put away (js/films.js)
  // Season details: beside the robot on wide screens, a sheet from the bottom of the window on phones (in the browser's
  // top layer, so no floor can cover it). The sheet also closes with a tap outside, Back's Escape or a pull downwards.
  const panel = byId('panel'), isSheet = () => panel.hasAttribute('popover');
  function openDetails() {
    hideDetails();
    panel.hidden = false;
    if (matchMedia('(max-width: 740px)').matches && panel.showPopover) {
      panel.popover = 'auto';
      panel.showPopover();
      panel.scrollTop = 0;
    }
    byId('close').focus({preventScroll: true});
  }
  function hideDetails() {
    if (isSheet()) {
      if (panel.matches(':popover-open')) panel.hidePopover();
      panel.removeAttribute('popover');
    }
    panel.style.translate = '';
    panel.hidden = true;
  }
  function closeDetails() {
    hideDetails();
    slotOf(selected).focus({preventScroll: true});
  }
  panel.addEventListener('toggle', event => { if (event.newState === 'closed' && isSheet() && !panel.matches(':popover-open')) hideDetails(); });
  let pull = null;
  panel.addEventListener('touchstart', event => { pull = isSheet() && panel.scrollTop <= 0 ? event.touches[0].clientY : null; }, {passive: true});
  panel.addEventListener('touchmove', event => {
    if (pull === null) return;
    const by = event.touches[0].clientY - pull;
    if (by <= 0 && !panel.style.translate) { pull = null; return; }
    if (event.cancelable) event.preventDefault();
    panel.style.translate = '0 ' + Math.max(0, by) + 'px';
  }, {passive: false});
  panel.addEventListener('touchend', event => {
    if (pull === null) return;
    const by = event.changedTouches[0].clientY - pull;
    pull = null;
    if (by > 90) closeDetails(); else panel.style.translate = '';
  });
  byId('close').onclick = closeDetails;
  byId('panel').onkeydown = event => { if (event.key === 'Escape') closeDetails(); };
  let resizing;
  addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => { if (!rack.inert && lastScene) scene(...lastScene); }, 150);
  });

  byId('loading').hidden = true;
  byId('hq').hidden = false;
  dressScreen(stageOf(grown())); // the main screen wears its stage's set from the start, not only once the rooms are up
  select(selected);
  centerSlot(slotOf(selected));
  showBench();
  byId('lamp').classList.toggle('lit', installed.size > 0);
  const ready = import('./base/main.js').then(async m => { await m.open(baseState()); base = m; m.quiet(quiet); }).catch(error => console.error('The base did not open.', error)).finally(clearLook);
  // ?preview=<season id> plays that season's install on the real HQ once, and no other; ?remodel= plays the opening
  // of a milestone, and ?hangar= shows the base as it will be after that many seasons.
  const preview = seasons.find(s => s.id === previewId);
  // The keys of this visit: the ones installing now, or a ?preview= one, then the season being watched.
  SentaiKeyTurn.preload([...pending, preview].filter(Boolean).map(s => s.id), true);
  if (active) SentaiKeyTurn.preload([active.id]);
  return playInstallations().then(() => preview && playInstallations([preview], {preview: true})).then(() => remodelPreview && ready.then(async () => {
    pretend = remodelPreview - 1;
    again();
    const show = () => { pretend = remodelPreview; again(); };
    if (base && !matchMedia('(prefers-reduced-motion: reduce)').matches) await openingOf(remodelPreview, null, show); else show();
  })).then(async () => { await ready; if (!previewId && !remodelPreview) await base?.welcomeYear(); }); // the first visit of a new year sees midnight (js/base/midnight.js)
}
