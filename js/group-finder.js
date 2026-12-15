import { adjacentSeats } from './seat-groups.js';
import { money, tiers } from './data.js';
import { icon } from './ui.js';

export function groupFinder({ form, onAdd, onPreview }) {
  const individual = form.querySelector('#single-seats');
  const group = document.createElement('section');
  group.className = 'group-results';
  group.hidden = true;
  group.innerHTML = `
    <div class="party-fields">
      <label>Seats together<select id="party-count">${[2, 3, 4, 5, 6].map((n) => `<option value="${n}">${n} seats</option>`).join('')}</select></label>
      <label>Section<select id="party-tier"><option value="">All sections</option>${Object.entries(tiers)
        .map(([name, tier]) => `<option value="${name}">${name} · ${money(tier.price)}</option>`)
        .join('')}</select></label>
    </div>
    <div class="group-choice">
      <button type="button" aria-label="Previous group" id="party-prev">${icon('chevron-left')}</button>
      <div aria-live="polite" aria-atomic="true" id="party-result"></div>
      <button type="button" aria-label="Next group" id="party-next">${icon('chevron-right')}</button>
    </div>
    <div class="group-actions">
      <button type="button" id="party-preview">${icon('eye')}<span></span></button>
      <button type="button" id="party-add"></button>
    </div>
    <p id="party-note" role="status"></p>`;
  form.append(group);
  const get = (id) => group.querySelector('#party-' + id);
  const tabs = form.querySelector('.finder-mode');
  let options = [],
    index = 0,
    status,
    chosen,
    canPreview;
  const centre = () => options[index]?.[Math.floor((options[index].length - 1) / 2)];
  function render() {
    const seats = options[index];
    const mid = centre();
    get('prev').disabled = index === 0;
    get('next').disabled = index + 1 >= options.length;
    get('add').hidden = !seats;
    get('preview').hidden = !seats || !canPreview;
    if (!seats) {
      get('result').textContent = 'No adjacent seats available';
      get('note').textContent = 'Try a different section or a smaller group.';
      return;
    }
    group.style.setProperty('--tier', tiers[mid.tier].color);
    get('result').innerHTML =
      `<small>${mid.tier} · Row ${mid.letter} · ${index + 1} of ${options.length}</small>
      <strong>${seats.map((s) => `<span>${s.id}</span>`).join('')}</strong>`;
    get('note').textContent = 'One row, no aisle between seats. Existing selections stay in your cart.';
    get('preview').querySelector('span').textContent = 'Preview ' + mid.id;
    get('add').textContent = `Add ${seats.length} · ${money(mid.price * seats.length)}`;
  }
  function search() {
    if (group.hidden || !status) return;
    index = 0;
    options = adjacentSeats(status, chosen, Number(get('count').value), get('tier').value);
    render();
  }
  function switchMode(together, tier) {
    individual.hidden = together;
    document.getElementById('done-picker').hidden = together;
    group.hidden = !together;
    if (tier !== undefined) get('tier').value = tier;
    for (const button of tabs.children)
      button.setAttribute('aria-pressed', String((button.dataset.modeGroup === 'yes') === together));
    search();
  }
  tabs.onclick = (event) => {
    const button = event.target.closest('button');
    if (button) switchMode(button.dataset.modeGroup === 'yes');
  };
  get('count').onchange = get('tier').onchange = search;
  get('prev').onclick = () => {
    if (index > 0) {
      index--;
      render();
    }
  };
  get('next').onclick = () => {
    if (index + 1 < options.length) {
      index++;
      render();
    }
  };
  get('preview').onclick = () => {
    if (canPreview && centre())
      onPreview(
        centre(),
        options[index].map((seat) => seat.id),
      );
  };
  get('add').onclick = () => {
    if (!options[index]) return;
    const ids = options[index].map((seat) => seat.id);
    const result = onAdd(ids);
    if (result !== true) get('note').textContent = result;
    else if (!canPreview) get('note').textContent = 'Added ' + ids.join(', ') + '.';
  };
  return {
    reset(tier) {
      switchMode(false, tier || '');
    },
    update(nextStatus, nextChosen, ready) {
      const same =
        status === nextStatus &&
        chosen?.size === nextChosen.size &&
        [...nextChosen].every((id) => chosen.has(id)) &&
        canPreview === ready;
      if (same) return;
      status = nextStatus;
      chosen = new Set(nextChosen);
      canPreview = ready;
      search();
    },
  };
}
