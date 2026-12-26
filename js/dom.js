// Element selection and creation: every module reaches the page through these helpers.

export const byId = id => document.getElementById(id);

export function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

// An element with a class, a button that does something, and whether everything should hold still.
export const make = (tag, name, text) => { const n = element(tag, text ?? ''); if (name) n.className = name; return n; };
export const press = (name, label, act) => { const b = make('button', name); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.onclick = act; return b; };
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const still = () => calm.matches || document.documentElement.dataset.motion === 'paused';
