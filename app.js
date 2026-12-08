// Placeholder: loads the data file and lists the seasons.
fetch('data/sentai.json')
  .then(r => r.json())
  .then(data => {
    const all = data.seasons.concat(data.specials || []);
    const cur = all.find(s => s.id === data.current.id);
    document.getElementById('current').textContent = cur
      ? `Now: ${cur.title}` + (cur.watched !== undefined ? `, ${cur.watched} episodes watched` : '')
      : `Now: ${data.current.id}`;
    const list = document.getElementById('seasons');
    for (const s of data.seasons) {
      const li = document.createElement('li');
      const eps = s.episodes ? `${s.watched}/${s.episodes}` : `${s.watched} eps`;
      li.textContent = `${s.title} (${s.year}, ${s.era}): ${s.status}, ${eps}`;
      li.className = s.status;
      list.appendChild(li);
    }
  })
  .catch(err => {
    document.getElementById('current').textContent = 'Could not load data/sentai.json';
    console.error(err);
  });
