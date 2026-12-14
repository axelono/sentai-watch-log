import { SCENES } from '../../js/scenes.js';

const grid = document.querySelector('#grid');
const status = document.querySelector('#status');
const motion = document.querySelector('#motion');

function setStill(still) {
  document.body.classList.toggle('still', still);
  motion.textContent = still ? 'Resume motion' : 'Pause motion';
}
setStill(new URLSearchParams(location.search).has('still'));
motion.onclick = () => setStill(!document.body.classList.contains('still'));

const visibility = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('offscreen', !entry.isIntersecting);
});

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url);
  return response.text();
}

async function makeCard(season, layers) {
  const card = document.createElement('article');
  card.className = 'screen';
  card.innerHTML = '<div class="copy"><p></p><h2></h2></div><div class="vector" aria-hidden="true"></div>';
  card.querySelector('p').textContent = season.year + ' / ' + season.era;
  card.querySelector('h2').textContent = season.short ?? season.title;
  grid.append(card);
  visibility.observe(card);

  const source = await fetchText('../../scenes/' + season.id + '.svg');
  const svg = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
  if (svg.localName !== 'svg') throw new Error(season.id);
  svg.setAttribute('viewBox', season.id === 'denziman' ? '84 -4 280 140' : '140 -4 224 140');
  const shading = layers.getElementById(season.id);
  if (shading) svg.prepend(document.importNode(shading, true));
  card.querySelector('.vector').append(document.importNode(svg, true));
}

try {
  const [data, details] = await Promise.all([
    fetchText('../../data/sentai.json'), fetchText('scene-shading.svg'),
  ]);
  const layers = new DOMParser().parseFromString(details, 'image/svg+xml');
  const seasons = JSON.parse(data).seasons.filter(s => SCENES.has(s.id));
  const results = await Promise.allSettled(seasons.map(s => makeCard(s, layers)));
  const vent = document.createElement('div');
  vent.className = 'blank';
  vent.setAttribute('aria-hidden', 'true');
  grid.append(vent);
  status.hidden = results.every(r => r.status === 'fulfilled');
  if (!status.hidden) status.textContent = 'Some scenes could not load. Reload the gallery to retry.';
} catch {
  status.textContent = 'Season data could not load. Reload the gallery to retry.';
}
