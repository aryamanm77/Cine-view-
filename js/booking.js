import '../css/booking.css';
import { groupFinder } from './group-finder.js';
import { dateLabel, formatTime, getShow, money, showParams, tiers } from './data.js';
import { getDraft, inventory, setDraft, showKey } from './booking-store.js';
import { clipFor, watchUrl } from './trailers.js';
import { seatById, seatRows, seats, sightline } from './seats.js';
import { cover, chrome, icon, icons } from './ui.js';

const show = getShow();
const detailsUrl = `./movie-details.html?film=${show.film.id}&date=${show.date}#showtimes`;
chrome('3d');
const main = document.querySelector('#main');
if (show.film.status !== 'now') {
  location.replace(detailsUrl);
} else {
  mount();
}

function mount() {
  const clip = clipFor(show.film);

  document.title = `Choose seats for ${show.film.title} | Cine`;
  main.innerHTML = `
  <div class="shell booking-shell" id="viewer">
    <header class="booking-top">
      <a href="${detailsUrl}" aria-label="Back to showtimes" title="Showtimes">${icon('arrow-left')}</a>
      <div><h1><span>Choose seats · </span>${show.film.title}</h1><p>${dateLabel(show.date)} · ${formatTime(show.time)} <span>· ${show.theatre.name} · ${show.theatre.room}</span></p></div>
      <button id="find-seat">${icon('armchair')} Find seat</button>
    </header>
    <div class="booking-layout">
      <section class="viewer" aria-label="Seat selection">
        <div class="viewer-toolbar">
          <div class="view-options" role="group" aria-label="Auditorium view">
            <button data-mode="overview" aria-pressed="true">${icon('box')} 3D View</button>
            <button data-mode="overhead" aria-pressed="false">${icon('eye')} Overhead</button>
          </div>
          <div class="seat-camera-bar" id="seat-camera" hidden>
            <button id="return-view" aria-label="Return to auditorium">${icon('arrow-left')} <span>Auditorium</span></button>
            <div class="compare-controls" role="group" aria-label="Compare available seats in this row">
              <button id="compare-prev" aria-label="Previous available seat">${icon('chevron-left')}</button>
              <div id="preview-seat" aria-live="polite"></div>
              <button id="compare-next" aria-label="Next available seat">${icon('chevron-right')}</button>
            </div>
          </div>
          <div class="viewer-tools">
            <details class="graphics-picker"><summary aria-label="Graphics options">${icon('sliders-horizontal')}</summary>
              <div class="tool-panel"><label for="quality">Graphics quality</label><select id="quality"><option>Auto</option><option>Low</option><option>Medium</option><option>High</option><option>Ultra</option></select><button id="measure">Measure frame rate</button><output id="metrics" aria-live="polite"></output></div>
            </details>
            <button id="fullscreen" aria-label="Enter fullscreen">${icon('maximize')}</button>
          </div>
        </div>
        <div class="viewport" id="viewport">
          <div id="canvas-holder" class="canvas-holder"></div>
          <div class="canvas-loading" id="canvas-loading"><span id="loading-spinner" aria-hidden="true">${icon('armchair')}</span><progress id="load-bar" aria-label="Loading auditorium"></progress><p id="progress" role="status">Loading auditorium…</p><button id="choose-seat-number" type="button">Choose by seat number</button><div id="fallback-fields"></div></div>
          <div id="sightline" hidden><span></span><span></span></div>
          <div id="hover-seat" class="seat-tooltip" aria-hidden="true" hidden></div>
          <div id="inspect" role="group" aria-label="Seat actions" hidden>
            <button id="prev-seat" aria-label="Previous seat">${icon('chevron-left')}</button>
            <div id="inspection" aria-live="polite"></div>
            <button id="next-seat" aria-label="Next seat">${icon('chevron-right')}</button>
            <button id="try-seat" type="button">${icon('eye')} <span>Preview</span></button>
            <button id="accept-seat" type="button"></button>
            <button id="dismiss-seat" aria-label="Cancel seat inspection">${icon('x')}</button>
          </div>
        </div>
        <div class="viewer-actions">
          <div id="controls-overlay" hidden>
            <button id="zoom-in" aria-label="Zoom in">${icon('plus')}</button>
            <button id="zoom-out" aria-label="Zoom out">${icon('minus')}</button>
            <button id="reset-view" aria-label="Reset camera">${icon('rotate-ccw')}</button>
          </div>
          <button id="lights-toggle" type="button" hidden>${icon('moon')} Turn lights off</button>
          <div class="media-tools">
            ${clip ? `<button id="trailer-toggle" aria-label="Play trailer on screen" aria-pressed="false" hidden>${icon('play')} Trailer</button>` : ''}
            ${
              clip?.youtube
                ? `<button id="trailer-sound" type="button" aria-label="Trailer sound" aria-pressed="false" disabled hidden>${icon('volume-x')}</button>
              <div id="trailer-availability" hidden><a href="${watchUrl(clip)}" target="_blank" rel="noopener">Official trailer ${icon('arrow-up-right')}</a></div>`
                : ''
            }
            <details class="viewer-help"><summary aria-label="Seat selection help">${icon('circle-help')}</summary>
              <div class="tool-panel">
                <strong>Choose seats</strong><p>Tap a chair, then choose Preview or Add. Use Find seat for an exact number.</p>
                <p>Use the arrows beside the seat number to compare available seats in the same row. Only Add changes your selection. Use × to remove a seat.</p>
                <div class="seat-legend"><span>Available</span><span>Selected</span><span>Reserved</span><span>Booked</span></div>
                <p>Drag to rotate. Pinch or scroll to zoom. Pan with two fingers or right-drag. Use arrow keys to rotate, Shift + arrows to pan, + / − to zoom and Home to reset. In a seat preview, [ and ] compare nearby seats.</p>
              </div>
            </details>
          </div>
        </div>
      </section>
      <aside class="booking-summary" aria-label="Booking summary">
        <div class="summary-film"><img src="${cover(show.film)}" alt=""><div><h2>${show.film.title}</h2><p class="summary-session">${dateLabel(show.date)} · ${formatTime(show.time)}</p><p>${show.film.format} · ${show.film.language}</p><p>${show.theatre.name} · ${show.theatre.room}</p></div></div>
        <div class="tier-heading">Choose a section</div><div id="section-legend">${Object.entries(tiers)
          .map(
            ([name, tier]) =>
              `<button data-tier="${name}" style="--tier:${tier.color}" aria-label="Choose ${name} seat, rows ${tier.rows}, ${money(tier.price)}">${icon('armchair')}<span>${name}<small>${tier.rows} <i>·</i> <b>${money(tier.price)}</b></small></span>${icon('chevron-right')}</button>`,
          )
          .join('')}</div>
        <div id="trial" hidden>
          <div><strong id="trial-name"></strong><small>Preview only</small></div>
          <button type="button" id="add-preview"></button>
        </div>
        <div class="booking-cart" id="booking-cart">
          <h3>Your seats <span id="seat-count">0</span></h3>
          <div id="picked-seats"></div>
          <div class="preview-tip">${icon('eye')}<span>Choose <strong>Preview</strong> to compare the view from each seat.</span></div>
          <div class="summary-key seat-legend"><span>Available</span><span>Selected</span><span>Reserved</span><span>Booked</span></div>
          <div class="summary-total"><div><span id="cart-caption">Total</span><strong id="total">${money(0)}</strong></div>
          <button class="button button-primary" id="confirm" disabled>Confirm booking ${icon('arrow-right')}</button></div>
        </div>
      </aside>
    </div>
    <dialog id="seat-number-picker" aria-labelledby="finder-title">
      <div class="picker-head"><h2 id="finder-title">Find a seat</h2><button id="close-picker" aria-label="Close seat finder">${icon('x')}</button></div>
      <div id="picker-body">
        <form id="seat-number-form">
          <div class="finder-mode" role="group" aria-label="Seat search">
            <button type="button" data-mode-group="no" aria-pressed="true">${icon('armchair')} By number</button>
            <button type="button" data-mode-group="yes" aria-pressed="false">${icon('users')} Sit together</button>
          </div>
          <div id="single-seats">
          <div id="row-directory" aria-label="Rows by section"></div>
          <div class="seat-number-fields">
            <label>Row<select id="seat-row">
              <option value="">All rows</option>
              ${Object.entries(tiers)
                .map(([name, tier]) => {
                  const rows = seatRows.filter(([first]) => first.tier === name);
                  return `<optgroup label="${name} · ${money(tier.price)}">${rows.map(([first]) => `<option value="${first.letter}">Row ${first.letter}</option>`).join('')}</optgroup>`;
                })
                .join('')}
            </select></label>
            <label>Seat number<select id="seat-number" required></select></label>
            <button id="add-seat" type="submit" disabled>Add seat</button>
          </div>
          <button type="button" id="finder-preview" hidden>${icon('eye')} <span></span></button>
          <div id="quick-mode" role="group" aria-label="Seat button action" hidden>
            <button type="button" data-intent="add" aria-pressed="true">${icon('plus')} Add seats</button>
            <button type="button" data-intent="preview" aria-pressed="false">${icon('eye')} Preview seats</button>
          </div>
          <div id="row-shortcuts"></div>
          <p id="finder-status" role="status"></p></div>
        </form>
      </div>
      <button class="button button-primary" id="done-picker">Done</button>
    </dialog>
    <p id="seat-notice" class="booking-notice" role="status"></p>
  </div>
`;

  const $ = (id) => document.getElementById(id);
  const viewer = $('viewer'),
    viewport = $('viewport'),
    notice = $('seat-notice'),
    help = $('viewer').querySelector('.viewer-help');
  let status = inventory(show);
  const draft = getDraft();
  const chosen = new Set(
    draft?.key === showKey(show) ? draft.seats.filter((id) => status.get(id) === 'available') : [],
  );
  let last = [...chosen].at(-1) ?? null;
  let viewing = null;
  let previewReturn = 'overview';
  let engine = null,
    mode = 'overview',
    unsupported = false;
  let candidate = null;
  const picker = $('seat-number-picker');
  const seatNumber = $('seat-number');
  const seatRow = $('seat-row');
  let previewGroup = null;
  const groups = groupFinder({
    form: $('seat-number-form'),
    onPreview(seat, ids) {
      picker.close();
      preview(seat, ids);
    },
    onAdd: addGroup,
  });
  function addGroup(ids) {
    // Check the whole suggestion before mutating the draft. A second tab
    // may have booked a seat while the finder was open.
    const current = inventory(show);
    if (ids.some((id) => chosen.has(id) || current.get(id) !== 'available')) {
      syncInventory();
      return 'Availability changed. Review the updated group.';
    }
    const previous = last;
    for (const id of ids) chosen.add(id);
    last = ids.at(-1);
    if (!persist()) {
      for (const id of ids) chosen.delete(id);
      last = previous;
      return 'Allow booking storage to add this group.';
    }
    if (picker.open) picker.close();
    update();
    $('picked-seats').scrollLeft = $('picked-seats').scrollWidth;
    announce('Added seats ' + ids.join(', ') + '.');
    return true;
  }
  let previewMode = false;
  const directory = $('row-directory');
  const actions = $('quick-mode');
  directory.innerHTML = Object.entries(tiers)
    .map(
      ([name, tier]) =>
        `<section style="--tier:${tier.color}"><div><strong>${name}</strong><small>${money(tier.price)}</small></div>
      ${seatRows
        .filter(([first]) => first.tier === name)
        .map(
          ([first]) =>
            `<button type="button" data-row="${first.letter}" aria-label="Row ${first.letter}, ${name}">${first.letter}</button>`,
        )
        .join('')}
    </section>`,
    )
    .join('');
  function setIntent(next) {
    previewMode = next;
    for (const button of actions.children)
      button.setAttribute('aria-pressed', String((button.dataset.intent === 'preview') === next));
  }
  actions.onclick = (event) => {
    const button = event.target.closest('[data-intent]');
    if (!button) return;
    setIntent(button.dataset.intent === 'preview');
    updateSeatOptions();
  };
  directory.onclick = (event) => {
    const row = event.target.closest('[data-row]')?.dataset.row;
    if (!row) return;
    seatRow.value = row;
    updateSeatOptions();
    seatRow.focus({ preventScroll: true });
  };
  let optionKey = '',
    optionStatus;
  function updateSeatOptions() {
    groups.update(status, chosen, Boolean(engine && !unsupported));
    if (unsupported || !seatRow.value) setIntent(false);
    directory.hidden = !!seatRow.value;
    actions.hidden = unsupported || !engine || !seatRow.value;
    const key = [seatRow.value, previewMode, ...chosen].join('|');
    if (key === optionKey && optionStatus === status) {
      updateAddButton();
      return;
    }
    optionKey = key;
    optionStatus = status;
    const current = seatNumber.value;
    const options = Object.entries(tiers)
      .map(([name, tier]) => {
        const matching = seats.filter(
          (seat) => seat.tier === name && (!seatRow.value || seat.letter === seatRow.value),
        );
        if (!matching.length) return '';
        const items = matching
          .map(({ id }) => {
            const state = chosen.has(id) ? 'selected' : status.get(id);
            const label = state === 'available' ? id : `${id} · ${state}`;
            const selectable = status.get(id) === 'available';
            return `<option value="${id}" ${selectable ? '' : 'disabled'}>${label}</option>`;
          })
          .join('');
        return `<optgroup label="${name} · Rows ${tier.rows} · ${money(tier.price)}">${items}</optgroup>`;
      })
      .join('');
    seatNumber.innerHTML = `<option value="">Select seat</option>${options}`;
    if (current && [...seatNumber.options].some((option) => option.value === current && !option.disabled))
      seatNumber.value = current;
    const row = seatRows.find(([first]) => first.letter === seatRow.value);
    const available = row?.filter(({ id }) => !chosen.has(id) && status.get(id) === 'available').length;
    if (row) $('row-shortcuts').style.setProperty('--tier', tiers[row[0].tier].color);
    $('row-shortcuts').innerHTML = row
      ? `<p>${row[0].tier} · ${money(row[0].price)} each <span>${available} available · ${previewMode ? 'Tap a seat to see its view' : 'Tap to add or remove'}</span></p><div>${row
          .map(({ id }) => {
            const state = chosen.has(id) ? 'selected' : status.get(id);
            return `<button type="button" data-quick="${id}" aria-label="${id}, ${state}" title="${id} · ${state}" class="${state}" ${state === 'available' || state === 'selected' ? '' : 'disabled'} aria-pressed="${state === 'selected'}">${id}</button>`;
          })
          .join('')}</div>`
      : '';
    $('finder-status').textContent = chosen.size
      ? `${[...chosen].join(', ')}  ·  ${money([...chosen].reduce((sum, id) => sum + seatById.get(id).price, 0))}`
      : row
        ? unsupported
          ? ''
          : 'Choose All rows to see every section.'
        : 'Choose a row to see individual seat numbers.';
    updateAddButton();
  }
  seatRow.addEventListener('change', updateSeatOptions);
  function updateAddButton() {
    const id = seatNumber.value;
    const available = status.get(id) === 'available';
    $('add-seat').disabled = !available || chosen.has(id);
    $('finder-preview').hidden = !engine || unsupported || !available;
    if (!$('finder-preview').hidden)
      $('finder-preview').querySelector('span').textContent = 'Preview seat ' + seatNumber.value;
  }
  $('finder-preview').onclick = () => {
    const seat = seatById.get(seatNumber.value);
    if (!seat || !engine || unsupported || status.get(seat.id) !== 'available') return;
    picker.close();
    preview(seat);
  };
  function openSeatNumber(tier) {
    groups.reset(tier);
    if (mode === 'seat') view(previewReturn);
    inspect(null);
    setIntent(false);
    seatRow.value = tier ? seats.find((seat) => seat.tier === tier).letter : '';
    seatNumber.value = '';
    updateSeatOptions();
    if (!unsupported) picker.showModal();
    seatRow.focus();
  }
  for (const id of ['find-seat', 'choose-seat-number']) $(id).onclick = () => openSeatNumber();
  for (const button of document.querySelectorAll('[data-tier]'))
    button.onclick = () => openSeatNumber(button.dataset.tier);
  for (const id of ['done-picker', 'close-picker']) $(id).onclick = () => picker.close();
  $('row-shortcuts').onclick = (event) => {
    const id = event.target.closest('[data-quick]')?.dataset.quick;
    if (!id || status.get(id) !== 'available') return;
    if (previewMode && engine && !unsupported) {
      picker.close();
      preview(seatById.get(id));
      return;
    }
    if (chosen.has(id)) remove(id);
    else {
      if (engine && !unsupported) seatNumber.value = id;
      select(seatById.get(id));
    }
    $('row-shortcuts').querySelector(`[data-quick="${id}"]`)?.focus({ preventScroll: true });
  };
  seatNumber.addEventListener('change', updateAddButton);
  $('seat-number-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const seat = seatById.get(seatNumber.value);
    if ($('single-seats').hidden || !seat || $('add-seat').disabled) return;
    if (!engine || unsupported) seatNumber.value = '';
    select(seat);

    seatNumber.focus({ preventScroll: true });
  });

  const trailerButton = $('trailer-toggle');
  const soundButton = $('trailer-sound');
  function reportTrailer({ allowed, state, muted }) {
    if (!trailerButton) return;
    const label = allowed
      ? 'Stop trailer on screen'
      : state === 'unavailable'
        ? 'Retry trailer on screen'
        : 'Play trailer on screen';
    trailerButton.setAttribute('aria-pressed', allowed);
    trailerButton.setAttribute('aria-label', label);
    trailerButton.title = label;
    trailerButton.dataset.state = state;
    trailerButton.innerHTML =
      icon(allowed ? 'pause' : 'play') + (state === 'unavailable' ? 'Retry' : 'Trailer');
    if (soundButton) {
      soundButton.disabled = state !== 'playing';
      soundButton.hidden = state === 'unavailable' || mode === 'overhead' || unsupported;
      soundButton.setAttribute('aria-pressed', !muted);
      soundButton.title = muted ? 'Turn trailer sound on' : 'Mute trailer';
      soundButton.innerHTML = icon(muted ? 'volume-x' : 'volume-2');
    }
    const availability = $('trailer-availability');
    if (availability) availability.hidden = state !== 'unavailable' || mode === 'overhead' || unsupported;
    icons();
  }
  trailerButton?.addEventListener('click', () => engine?.toggleTrailer());
  soundButton?.addEventListener('click', () => engine?.toggleTrailerSound());

  function inspect(seat) {
    candidate = seat;
    viewer.classList.toggle('inspecting', !!seat);
    $('hover-seat').hidden = true;
    $('inspect').hidden = !seat;
    $('section-legend').hidden = !!seat || mode === 'seat';
    engine?.updateIndicators(status, chosen, null, seat?.id);
    if (!seat) return;
    const state = chosen.has(seat.id) ? 'selected' : status.get(seat.id);
    $('inspection').innerHTML =
      `<strong>${seat.id}</strong><small><span>${seat.tier}</span><span>${money(seat.price)}</span></small>`;
    $('inspection').style.setProperty('--tier', tiers[seat.tier].color);
    $('prev-seat').disabled = !seat.col;
    $('next-seat').disabled = seat.col === seatRows[seat.row].length - 1;
    const selected = state === 'selected';
    $('inspect').dataset.state = state;
    const previewButton = $('try-seat');
    previewButton.hidden = status.get(seat.id) !== 'available';
    previewButton.querySelector('span').textContent = selected ? `Preview ${seat.id}` : 'Preview';
    previewButton.setAttribute('aria-label', `Preview seat ${seat.id}${selected ? '' : ' before adding'}`);
    const action = $('accept-seat');
    action.hidden = selected;
    action.textContent = state === 'available' ? `Add ${seat.id}` : state;
    action.disabled = state !== 'available';
  }
  $('prev-seat').onclick = () => inspect(seatRows[candidate.row][candidate.col - 1]);
  $('next-seat').onclick = () => inspect(seatRows[candidate.row][candidate.col + 1]);
  $('try-seat').onclick = () => {
    if (candidate) preview(candidate);
  };
  $('dismiss-seat').onclick = () => inspect(null);
  $('accept-seat').onclick = () => {
    if (!candidate) return;
    select(candidate, { keepInspection: true });
    if (!$('try-seat').hidden) $('try-seat').focus({ preventScroll: true });
  };
  // The camera may inspect a seat without changing the persisted draft.
  // Walk within its row, skipping unavailable seats in either direction.
  function neighbor(direction) {
    const current = seatById.get(viewing);
    if (!current) return;
    const row = seatRows[current.row];
    for (let col = current.col + direction; row[col]; col += direction) {
      if (status.get(row[col].id) === 'available') return row[col];
    }
  }
  function syncPreview() {
    const seated = mode === 'seat' && !unsupported;
    const trial = seated && !chosen.has(viewing);
    $('trial').hidden = !trial;
    viewer.classList.toggle('trial-active', trial);
    if (!seated) return;
    const chair = seatById.get(viewing);
    if (trial) {
      $('trial-name').textContent = chair.tier + ' · ' + money(chair.price);
      $('trial-name').style.color = tiers[chair.tier].color;
      if (previewGroup) {
        $('trial-name').textContent =
          previewGroup[0] + '–' + previewGroup.at(-1) + ' · ' + money(chair.price * previewGroup.length);
        $('add-preview').textContent = 'Add ' + previewGroup.length + ' seats';
      } else $('add-preview').textContent = 'Add seat ' + chair.id;
    }
    for (const [id, dir] of [
      ['compare-prev', -1],
      ['compare-next', 1],
    ]) {
      const seat = neighbor(dir);
      const button = $(id);
      button.disabled = !seat;
      button.title = seat ? 'View from ' + seat.id : 'End of available seats';
    }
  }
  for (const [id, dir] of [
    ['compare-prev', -1],
    ['compare-next', 1],
  ]) {
    $(id).onclick = () => {
      const seat = neighbor(dir);
      if (seat) preview(seat);
    };
  }
  $('add-preview').onclick = () => {
    if (mode !== 'seat') return;
    if (previewGroup) {
      const outcome = addGroup(previewGroup);
      if (outcome !== true) announce(outcome);
      else previewGroup = null;
    } else select(seatById.get(viewing));
    engine?.canvas.focus({ preventScroll: true });
  };
  let cartKey;
  function update() {
    inspect(candidate);
    syncPreview();
    const hideTrailerControls = !engine || unsupported || mode === 'overhead';
    if (trailerButton) trailerButton.hidden = hideTrailerControls;
    if (soundButton)
      soundButton.hidden = hideTrailerControls || trailerButton.dataset.state === 'unavailable';
    if ($('trailer-availability'))
      $('trailer-availability').hidden = hideTrailerControls || trailerButton.dataset.state !== 'unavailable';
    const total = money([...chosen].reduce((sum, id) => sum + seatById.get(id).price, 0));
    $('seat-count').textContent = chosen.size;
    $('cart-caption').textContent = chosen.size
      ? `${chosen.size} ${chosen.size === 1 ? 'seat' : 'seats'}`
      : 'Total';
    $('booking-cart').classList.toggle('has-seats', chosen.size > 0);
    $('total').textContent = total;
    $('confirm').disabled = !chosen.size;
    const pickedSeats = $('picked-seats');
    const key = [Boolean(engine && !unsupported), ...chosen].join('|');
    if (key === cartKey) {
      for (const preview of pickedSeats.querySelectorAll('[data-preview]'))
        preview.setAttribute('aria-pressed', mode === 'seat' && viewing === preview.dataset.preview);
      updateSeatOptions();
      icons();
      return;
    }
    cartKey = key;
    const scrollLeft = pickedSeats.scrollLeft;
    pickedSeats.innerHTML = chosen.size
      ? [...chosen]
          .map((id) => {
            const seat = seatById.get(id);
            const label =
              engine && !unsupported
                ? `<button data-preview="${id}" aria-label="Preview seat ${id}" aria-pressed="${mode === 'seat' && viewing === id}"><span>${icon('eye')} Preview</span><strong>${id}</strong></button>`
                : `<strong class="seat-chip-id">${id}</strong>`;
            return `<div class="seat-chip" title="${seat.tier} · ${money(seat.price)}">${label}<button data-remove="${id}" aria-label="Remove seat ${id}">${icon('x')}</button></div>`;
          })
          .join('')
      : unsupported
        ? '<p>Choose a row and seat number above.</p>'
        : '<p>Tap a chair to preview the view or add it.</p>';
    pickedSeats.scrollLeft = scrollLeft;
    updateSeatOptions();
    icons();
  }
  function announce(message) {
    notice.textContent = message;
    notice.classList.toggle('error', /unavailable|no longer/.test(message));
  }
  function persist() {
    try {
      setDraft({ key: showKey(show), seats: [...chosen] });
      return true;
    } catch {
      announce('Booking storage is unavailable. Allow site storage to continue.');
      return false;
    }
  }

  const lightsToggle = $('lights-toggle');
  let lightsOff = false;

  function updateLightsToggle() {
    $('sightline').hidden = mode !== 'seat' || unsupported || lightsOff;
    lightsToggle.hidden = mode !== 'seat' || !engine || unsupported;
    lightsToggle.innerHTML = lightsOff ? `${icon('sun')} Turn lights on` : `${icon('moon')} Turn lights off`;
    lightsToggle.classList.toggle('lights-off', lightsOff);
  }

  lightsToggle.addEventListener('click', () => {
    if (mode !== 'seat' || !engine || unsupported) return;
    lightsOff = !lightsOff;
    engine.setLightsOff(lightsOff);
    updateLightsToggle();
    icons();
    announce(lightsOff ? 'Auditorium lights are off.' : 'Auditorium lights are on.');
  });

  function view(next) {
    if (unsupported) return;
    mode = next;
    if (next !== 'seat') previewGroup = null;
    candidate = null;
    viewer.querySelector('.view-options').hidden = next === 'seat';
    if (next !== 'seat') lightsOff = false;
    updateLightsToggle();
    $('canvas-loading').hidden = Boolean(engine);
    $('seat-camera').hidden = next !== 'seat';
    $('controls-overlay').hidden = next === 'seat' || !engine;
    $('hover-seat').hidden = true;
    viewer
      .querySelectorAll('[data-mode]')
      .forEach((button) => button.setAttribute('aria-pressed', button.dataset.mode === next));
    if (next !== 'seat') engine?.show(next);
    update();
  }
  function preview(seat, group = null) {
    if (!engine || unsupported || !seat || status.get(seat.id) !== 'available') return;
    if (mode !== 'seat') previewReturn = mode;
    previewGroup = group;
    viewing = seat.id;
    const { distance, angle } = sightline(seat);
    $('sightline').children[0].textContent = distance.toFixed(1) + ' m to screen';
    $('sightline').children[1].textContent = Math.round(angle) + '° horizontal view';
    view('seat');
    $('preview-seat').innerHTML =
      `<strong>Seat ${seat.id}</strong><span>${seat.tier} · ${money(seat.price)}</span>`;
    icons();
    engine.preview(seat);
    announce(
      `Previewing seat ${seat.id}. ${group ? 'Group ' + group.join(', ') + '. Add all seats to your booking.' : chosen.has(seat.id) ? 'Selected.' : 'Add this seat to include it in your booking.'}`,
    );
    const chip = $('picked-seats').querySelector('[data-preview="' + seat.id + '"]');
    if (chip) chip.parentElement.scrollIntoView({ block: 'nearest', inline: 'nearest' });

    engine.canvas.focus({ preventScroll: true });
  }
  function select(seat, { keepInspection = false } = {}) {
    const state = status.get(seat.id);
    if (state !== 'available') {
      announce(`Seat ${seat.id} is ${state}. Choose an available seat.`);
      return;
    }
    if (chosen.has(seat.id)) return;
    if (!keepInspection) candidate = null;
    chosen.add(seat.id);
    last = seat.id;
    if (persist()) announce(`Seat ${seat.id} selected. ${seat.tier}, ${money(seat.price)}.`);
    update();
    // Reveal the latest chip without moving the camera or scrolling the page.
    const chips = $('picked-seats');
    chips.scrollLeft = chips.scrollWidth;
    chips.scrollTop = chips.scrollHeight;
  }

  function remove(id) {
    chosen.delete(id);
    if (last === id) last = [...chosen].at(-1) ?? null;
    if (mode === 'seat' && !last && id === viewing) view(previewReturn);
    else if (mode === 'seat' && last && id === viewing) preview(seatById.get(last));
    if (persist()) announce(`Seat ${id} removed.`);
    update();
  }

  function fallback(message) {
    unsupported = true;
    mode = 'overview';
    previewGroup = null;
    engine?.pause();
    lightsOff = false;
    updateLightsToggle();
    viewer.classList.add('is-unsupported');
    $('canvas-holder').hidden = true;
    $('canvas-loading').hidden = false;
    $('loading-spinner').hidden = true;
    $('load-bar').hidden = true;
    $('progress').textContent = message;
    for (const id of ['seat-camera', 'controls-overlay', 'hover-seat']) $(id).hidden = true;
    if (document.fullscreenElement === viewer) document.exitFullscreen().catch(() => {});
    if (viewer.classList.contains('is-expanded')) collapseViewer();
    candidate = null;
    picker.close();
    $('fallback-fields').append($('seat-number-form'));
    update();
  }

  for (const button of viewer.querySelectorAll('[data-mode]'))
    button.addEventListener('click', () => view(button.dataset.mode));
  const returnView = $('return-view');
  function returnToAuditorium() {
    if (mode !== 'seat') return;
    view(previewReturn);
    engine?.canvas.focus({ preventScroll: true });
  }
  returnView.addEventListener('click', returnToAuditorium);
  // A drag on the canvas can suppress the next compatibility click in
  // Chromium. Accept a stationary touch release too. The mode guard above
  // ensures a following native click never restarts the camera flight.
  let returnTap = null;
  returnView.addEventListener('pointerdown', (event) => {
    returnTap =
      event.pointerType === 'touch' && event.isPrimary
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : null;
  });
  returnView.addEventListener('pointercancel', () => {
    returnTap = null;
  });
  returnView.addEventListener('pointerup', (event) => {
    const tap = returnTap;
    returnTap = null;
    if (!tap || tap.id !== event.pointerId || Math.hypot(tap.x - event.clientX, tap.y - event.clientY) > 8)
      return;
    const target = document.elementFromPoint(event.clientX, event.clientY);
    if (returnView.contains(target)) returnToAuditorium();
  });
  $('zoom-in').addEventListener('click', () => engine?.controller.zoom(0.83));
  $('zoom-out').addEventListener('click', () => engine?.controller.zoom(1.19));
  $('reset-view').addEventListener('click', () => engine?.reset());
  $('quality').addEventListener('change', (event) => engine?.applyQuality(event.target.value));
  $('measure').addEventListener('click', async () => {
    if (!engine || unsupported) return;
    $('measure').disabled = true;
    $('metrics').textContent = 'Measuring…';
    const result = await engine.measure();
    if (result)
      $('metrics').textContent = `${result.fps} FPS · ${result.quality} · ${result.width} × ${result.height}`;
    else $('metrics').textContent = 'Measurement interrupted.';
    $('measure').disabled = unsupported;
  });
  $('picked-seats').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.preview) {
      preview(seatById.get(button.dataset.preview));
      return;
    }
    remove(button.dataset.remove);
    if (event.detail === 0)
      (
        $('picked-seats').querySelector('[data-remove]') || (unsupported ? seatNumber : engine?.canvas)
      )?.focus();
  });
  document.addEventListener('click', (event) => {
    for (const panel of viewer.querySelectorAll('details[open]'))
      if (!panel.contains(event.target)) panel.open = false;
  });

  function fullscreenUI() {
    const full = Boolean(document.fullscreenElement) || viewer.classList.contains('is-expanded');
    $('fullscreen').setAttribute('aria-label', full ? 'Exit fullscreen' : 'Enter fullscreen');
    $('fullscreen').innerHTML = icon(full ? 'minimize' : 'maximize');
    icons();
  }
  function collapseViewer() {
    viewer.classList.remove('is-expanded');
    document.body.classList.remove('theatre-expanded');
    fullscreenUI();
  }
  $('fullscreen').addEventListener('click', async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (viewer.classList.contains('is-expanded')) {
      collapseViewer();
      return;
    }
    if (viewer.requestFullscreen) {
      try {
        await viewer.requestFullscreen();
        return;
      } catch {
        /* Use an in-page fullscreen viewer. */
      }
    }
    viewer.classList.add('is-expanded');
    document.body.classList.add('theatre-expanded');
    fullscreenUI();
  });
  document.addEventListener('fullscreenchange', fullscreenUI);
  document.addEventListener('keydown', (event) => {
    if (mode === 'seat' && event.target === engine?.canvas && ['[', ']'].includes(event.key)) {
      event.preventDefault();
      preview(neighbor(event.key === '[' ? -1 : 1));
      return;
    }
    if (event.key !== 'Escape' || picker.open) return;
    const panel = viewer.querySelector('details[open]');
    if (panel) panel.open = false;
    else if (candidate) inspect(null);
    else if (viewer.classList.contains('is-expanded')) collapseViewer();
    else if (event.key === 'Escape' && mode === 'seat' && !document.fullscreenElement) view(previewReturn);
  });
  $('confirm').addEventListener('click', () => {
    if (!chosen.size || !persist()) return;
    location.href = `./checkout.html?${showParams(show)}`;
  });
  function syncInventory() {
    status = inventory(show);
    if (mode === 'seat' && previewGroup?.some((id) => status.get(id) !== 'available')) {
      view(previewReturn);
      announce('These seats are no longer available together. Find another group.');
    }
    if (mode === 'seat' && status.get(viewing) !== 'available') {
      view(previewReturn);
      announce('The previewed seat is no longer available.');
    }
    const removed = [...chosen].filter((id) => status.get(id) !== 'available');
    if (removed.length) {
      for (const id of removed) chosen.delete(id);
      last = [...chosen].at(-1) ?? null;
      persist();
      if (mode === 'seat') view(previewReturn);
      announce(`Seats ${removed.join(', ')} are no longer available.`);
    }
    update();
  }
  window.addEventListener('storage', (event) => {
    if (event.key === null || event.key === 'cineview.bookings.v1') syncInventory();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) syncInventory();
  });
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) engine?.destroy();
  });

  view('overview');
  import('./renderer.js')
    .then(({ createTheatre }) =>
      createTheatre({
        holder: $('canvas-holder'),
        film: show.film,
        onProgress(loaded, total) {
          $('load-bar').value = loaded / total;
          $('progress').textContent = `Loading auditorium… ${Math.round((loaded / total) * 100)}%`;
        },
        onSelect(seat) {
          inspect(seat);
        },
        onHover(seat, event) {
          const tooltip = $('hover-seat');
          tooltip.hidden = !seat || !!candidate;
          engine?.updateIndicators(status, chosen, seat?.id, candidate?.id);
          if (!seat) return;
          const rect = viewport.getBoundingClientRect();
          tooltip.style.left = `${Math.min(rect.width - 230, Math.max(8, event.clientX - rect.left + 12))}px`;
          tooltip.style.top = `${Math.max(8, event.clientY - rect.top - 48)}px`;
          tooltip.textContent = `${seat.id} · ${seat.tier} · ${money(seat.price)} · ${chosen.has(seat.id) ? 'selected' : status.get(seat.id)}`;
        },
        onTrailer: reportTrailer,
        onContext(context) {
          if (context === 'lost')
            fallback('3D graphics were interrupted. You can still choose by seat number.');
          else {
            unsupported = false;
            $('picker-body').append($('seat-number-form'));
            viewer.classList.remove('is-unsupported');
            $('canvas-holder').hidden = false;
            announce('3D graphics recovered.');
            view('overview');
          }
        },
      }),
    )
    .then((result) => {
      engine = result;
      engine.canvas.addEventListener('theatre-reset', () => view(mode === 'seat' ? previewReturn : mode));
      $('quality').options[0].textContent = `Auto (${engine.auto})`;
      view(mode);
      help.removeAttribute('open');
    })
    .catch((error) => {
      console.warn('Cine 3D initialization:', error.message);
      fallback('3D is unavailable in this browser. You can still choose by seat number.');
    });
}
