// Element selection and creation: every module reaches the page through these two helpers.

export const byId = id => document.getElementById(id);

export function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
