// The header's "Pause motion" / "Play motion" button: stops the looping ambient effects in css/motion.css.
// Shown only while the system allows motion (reduced motion already turns them off). The choice is kept in
// localStorage; an inline script in index.html applies it before the first paint.
const key = 'sentai-hq-motion';
const root = document.documentElement;
const button = document.getElementById('motion-toggle');
const allowsMotion = matchMedia('(prefers-reduced-motion: no-preference)');

function show() {
  button.textContent = root.dataset.motion === 'paused' ? 'Play motion' : 'Pause motion';
  button.hidden = !allowsMotion.matches;
}

button.addEventListener('click', () => {
  const paused = root.dataset.motion !== 'paused';
  if (paused) root.dataset.motion = 'paused'; else delete root.dataset.motion;
  try {
    if (paused) localStorage.setItem(key, 'paused'); else localStorage.removeItem(key);
  } catch { /* storage unavailable: the choice lasts for this visit */ }
  show();
});
allowsMotion.addEventListener('change', show);
show();
