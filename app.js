// Placeholder: loads the data file and lists the seasons.
fetch('data/sentai.json')
  .then(r => r.json())
  .then(data => {
    const cur = data.seasons.find(s => s.id === data.current.season);
    document.getElementById('current').textContent =
      `Now: ${cur ? cur.title : data.current.season}, episode ${data.current.episode}`;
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
