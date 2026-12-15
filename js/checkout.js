import '../css/checkout.css';
import { dateLabel, formatTime, getShow, money, showParams, tiers } from './data.js';
import { confirmBooking, getDraft, inventory, showKey } from './booking-store.js';
import { seatById } from './seats.js';
import { cover, chrome, icon, icons } from './ui.js';

const show = getShow();
const draft = getDraft();
const state = inventory(show);
const ids = draft?.key === showKey(show) && show.film.status === 'now' ? [...new Set(draft.seats)] : [];
const selection = ids.map((id) => seatById.get(id));
const unavailable = ids.some((id) => state.get(id) !== 'available');
const total = selection.reduce((sum, seat) => sum + (seat?.price ?? 0), 0);
const bookingUrl = `./booking.html?${showParams(show)}`;
chrome();
const main = document.querySelector('#main');

main.innerHTML = `<section class="shell flow">
  <a class="back-link" href="${bookingUrl}">${icon('arrow-left')} Back to seats</a>
  <p class="eyebrow"><span></span> STEP 2 OF 3</p><h1 class="display">Review & pay</h1>
  ${
    selection.length && !unavailable
      ? `
    <div class="checkout-grid">
      <form id="checkout-form" class="checkout-form">
        <section class="flow-card"><h2>${icon('users')} Contact details</h2><p>Your name appears on the ticket. We’ll save your email with this demo booking.</p>
          <div class="form-fields">
            <label>Full name<input name="customerName" autocomplete="name" required maxlength="65" placeholder="Your full name"></label>
            <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="120" placeholder="you@example.com"></label>
          </div>
        </section>
        <section class="flow-card"><h2>${icon('wallet')} Payment method</h2><p class="demo-note">${icon('lock-keyhole')} Demo only. No charge or payment details required.</p>
          <fieldset class="payment-options"><legend>Choose an option</legend>
            <label><input type="radio" name="payment" value="Demo card" checked> ${icon('credit-card')} Demo card</label>
            <label><input type="radio" name="payment" value="Demo wallet"> ${icon('wallet')} Demo wallet</label>
          </fieldset>
        </section>
        <button class="button button-primary" id="pay" type="submit">Simulate payment · ${money(total)} ${icon('arrow-right')}</button>
        <p id="checkout-message" class="flow-message" role="alert"></p>
      </form>
      <aside class="flow-card checkout-summary" aria-label="Booking summary">
        <div class="checkout-film"><img src="${cover(show.film)}" alt=""><div><h2>${show.film.title}</h2><p>${show.film.format} · ${show.film.language}</p></div></div>
        <p>${icon('map-pin')} ${show.theatre.name} · ${show.theatre.room}</p>
        <p>${icon('calendar-days')} ${dateLabel(show.date)} · ${formatTime(show.time)}</p>
        <ul class="checkout-seats">${selection.map((seat) => `<li style="--tier:${tiers[seat.tier].color}"><span>Seat <strong>${seat.id}</strong> · ${seat.tier}</span><span>${money(seat.price)}</span></li>`).join('')}</ul>
        <div class="checkout-total"><strong>Total</strong><strong>${money(total)}</strong></div>
      </aside>
    </div>`
      : `<div class="empty-state flow-empty">${icon('armchair')}<h2>${unavailable ? 'Some seats are no longer available.' : 'Choose your seats first.'}</h2>
      <p>${unavailable ? 'Availability changed for this show. Return to the auditorium to find seats.' : 'Your show and seat details will appear here after selection.'}</p>
      <a class="button button-primary" href="${bookingUrl}">Choose seats ${icon('arrow-right')}</a>
    </div>`
  }
</section>`;
icons();

let pending = false;
const form = document.querySelector('#checkout-form');
// Recheck an open checkout if a second tab books the same show.
function reconcile() {
  if (!form || pending) return;
  const current = inventory(show);
  const taken = ids.filter((id) => current.get(id) !== 'available');
  const validDraft = getDraft();
  const changed = validDraft?.key !== showKey(show) || validDraft.seats.join(',') !== ids.join(',');
  document.querySelector('#pay').disabled = Boolean(taken.length || changed);
  document.querySelector('#checkout-message').textContent = taken.length
    ? 'No longer available: ' + taken.join(', ') + '. Return to seats to update your selection.'
    : changed
      ? 'Your seat selection changed. Return to seats to review it.'
      : '';
}
window.addEventListener('storage', (event) => {
  if (!event.key || event.key === 'cineview.bookings.v1') reconcile();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    pending = false;
    form?.removeAttribute('aria-busy');
    reconcile();
  }
});
form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = document.querySelector('#pay');
  if (pending || submit.disabled) return;
  const feedback = document.querySelector('#checkout-message');
  const fields = new FormData(form);
  const name = fields.get('customerName').trim();
  if (!name) {
    feedback.textContent = 'Enter the name that should appear on the ticket.';
    form.elements.customerName.focus();
    return;
  }
  submit.disabled = true;
  pending = true;
  form.setAttribute('aria-busy', 'true');
  feedback.textContent = 'Saving your ticket…';
  try {
    const booking = await confirmBooking(
      show,
      ids,
      { name, email: fields.get('email').trim() },
      fields.get('payment'),
    );
    location.href = `./ticket.html?id=${encodeURIComponent(booking.id)}`;
  } catch (error) {
    pending = false;
    form.removeAttribute('aria-busy');
    reconcile();
    if (submit.disabled) return;
    feedback.textContent =
      error.name === 'QuotaExceededError' || error.name === 'SecurityError'
        ? 'CineView could not save the ticket in this browser. Check that site storage is available.'
        : error.message;
  }
});
