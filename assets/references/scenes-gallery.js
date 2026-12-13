import { SCENES } from '../../js/scenes.js';

// Each engraving's cell in the sheet, followed by its light source within the cell.
const plates = new Map([
  ['denziman', [0, 28, 25]], ['sunvulcan', [1, 50, 55]], ['goggle-v', [2, 76, 34]],
  ['dynaman', [3, 55, 36]], ['bioman', [4, 51, 29]], ['changeman', [5, 40, 46]],
  ['flashman', [6, 24, 29]], ['maskman', [7, 80, 72]], ['liveman', [8, 20, 76]],
  ['turboranger', [9, 78, 32]], ['fiveman', [10, 48, 36]], ['jetman', [11, 54, 37]],
  ['zyuranger', [12, 47, 30]], ['dairanger', [13, 71, 23]], ['kakuranger', [14, 67, 17]],
  ['ohranger', [15, 51, 26]], ['carranger', [16, 38, 71]], ['megaranger', [17, 53, 37]],
  ['gingaman', [18, 70, 72]],
]);
const grid = document.querySelector('#grid');
const status = document.querySelector('#status');
const view = document.querySelector('#view');
const motion = document.querySelector('#motion');
const vectors = new Map();

function setStill(still) {
  document.body.classList.toggle('still', still);
  motion.textContent = still ? 'Resume motion' : 'Pause motion';
}
setStill(new URLSearchParams(location.search).has('still'));
motion.onclick = () => setStill(!document.body.classList.contains('still'));

async function loadVector(card) {
  const id = card.dataset.id;
  if (vectors.has(id)) return vectors.get(id);
  const task = (async () => {
    const response = await fetch('../../scenes/' + id + '.svg');
    if (!response.ok) throw new Error(id);
    const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
    if (svg.localName !== 'svg') throw new Error(id);
    card.querySelector('.vector').replaceChildren(document.importNode(svg, true));
  })();
  vectors.set(id, task);
  try { await task; } catch (error) { vectors.delete(id); throw error; }
}

async function setView() {
  const live = view.value === 'vectors';
  document.body.classList.toggle('vectors', live);
  status.hidden = true;
  if (live) {
    const results = await Promise.allSettled(Array.from(grid.querySelectorAll('.screen'), loadVector));
    if (view.value === 'vectors' && results.some(r => r.status === 'rejected')) {
      status.textContent = 'Some live vectors could not load. Switch views to retry.';
      status.hidden = false;
    }
  }
}
view.onchange = setView;

function makeCard(season) {
  const card = document.createElement('article');
  card.className = 'screen';
  card.dataset.id = season.id;
  card.innerHTML = '<div class="art" aria-hidden="true"><div class="engraving"></div><div class="light"></div></div><div class="vector" aria-hidden="true"></div><div class="copy"><p></p><h2></h2></div>';
  card.querySelector('p').textContent = season.year + ' / ' + season.era;
  card.querySelector('h2').textContent = season.short ?? season.title;
  const [cell, x, y] = plates.get(season.id);
  card.style.setProperty('--tile', ((cell % 4) * 100 / 3) + '% ' + (Math.floor(cell / 4) * 25) + '%');
  card.style.setProperty('--focus', x + '% ' + y + '%');
  card.style.setProperty('--period', (3.5 + cell % 4 * .65) + 's');
  return card;
}

try {
  const response = await fetch('../../data/sentai.json');
  if (!response.ok) throw new Error('Season data unavailable');
  const { seasons } = await response.json();
  grid.replaceChildren(...seasons.filter(s => SCENES.has(s.id) && plates.has(s.id)).map(makeCard));
  const vent = document.createElement('div');
  vent.className = 'blank';
  vent.setAttribute('aria-hidden', 'true');
  grid.append(vent);
  await setView();
} catch {
  status.textContent = 'Season data could not load. Reload the gallery to try again.';
  status.hidden = false;
}
