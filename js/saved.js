import { esc, icon } from './ui.js';

const key = 'cineview.saved.v1';
function read() {
  const value = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(value)) throw new TypeError('Invalid saved list');
  return new Set(value.filter((id) => typeof id === 'string'));
}
let ids = new Set();
try {
  ids = read();
} catch {
  /* Browsing still works when storage is denied. */
}
export const savedIds = () => Array.from(ids).reverse();
export function saveButton(film, expanded = false) {
  return `<button type="button" class="save-film" data-save="${esc(film.id)}" aria-label="Save ${esc(film.title)}" aria-pressed="${ids.has(film.id)}">${icon('bookmark')}${expanded ? '<span>Save</span>' : ''}</button>`;
}
export function paintSaved(root) {
  const tab = document.querySelector('[data-status="saved"]');
  if (tab) tab.classList.toggle('has-saved', ids.size > 0);
  for (const button of root.querySelectorAll('[data-save]')) {
    const saved = ids.has(button.dataset.save);
    if (button.getAttribute('aria-pressed') !== String(saved))
      button.setAttribute('aria-pressed', String(saved));
    const label = button.querySelector('span');
    if (label) label.textContent = saved ? 'Saved' : 'Save';
  }
}
export function bindSaved(root, changed = () => {}) {
  const feedback = document.createElement('div');
  feedback.className = 'save-notice';
  feedback.setAttribute('role', 'status');
  document.body.append(feedback);
  let timer;
  function refresh() {
    paintSaved(root);
    changed();
  }
  function sync() {
    try {
      ids = read();
    } catch {
      return;
    }
    refresh();
  }
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-save]');
    if (!button) return;
    const id = button.dataset.save;
    try {
      const next = read();
      const remove = next.delete(id);
      if (!remove) next.add(id);
      localStorage.setItem(key, JSON.stringify([...next]));
      ids = next;
      feedback.textContent = remove ? 'Removed from Saved' : 'Added to Saved';
    } catch {
      feedback.textContent = 'Allow browser storage to save films.';
    }
    clearTimeout(timer);
    timer = setTimeout(() => (feedback.textContent = ''), 2400);
    refresh();
  });
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key === key) sync();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) sync();
  });
  window.addEventListener('pagehide', () => {
    clearTimeout(timer);
    feedback.textContent = '';
  });
  paintSaved(root);
}
