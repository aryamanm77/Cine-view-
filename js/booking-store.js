import { seatById, seats } from './seats.js';

const BOOKINGS = 'cineview.bookings.v1';
const DRAFT = 'cineview.draft.v1';
function readBookings() {
  const records = JSON.parse(localStorage.getItem(BOOKINGS) ?? '[]');
  if (!Array.isArray(records)) throw new Error('Unexpected booking history format.');
  return records;
}

function usableBookings(records) {
  return records.filter(
    (record) =>
      record &&
      typeof record.id === 'string' &&
      Array.isArray(record.seats) &&
      typeof record.time === 'string' &&
      Number.isFinite(Date.parse(record.date + 'T12:00:00')),
  );
}
export function getBookings() {
  try {
    return usableBookings(readBookings());
  } catch {
    return [];
  }
}
export function getDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT));
    return Array.isArray(draft?.seats) ? draft : null;
  } catch {
    return null;
  }
}
export const setDraft = (draft) => sessionStorage.setItem(DRAFT, JSON.stringify(draft));
export const showKey = (show) => `${show.film.id}|${show.theatre.id}|${show.date}|${show.time}`;

export function inventory(show, records = getBookings()) {
  const key = showKey(show);
  const occupied = new Set(
    records.filter((booking) => booking.showKey === key).flatMap((booking) => booking.seats),
  );
  const seed = [...key].reduce((number, letter) => (Math.imul(number, 31) + letter.charCodeAt(0)) >>> 0, 17);
  return new Map(
    seats.map((seat, index) => {
      const sample = ((Math.imul(index + 7, 2654435761) ^ seed) >>> 0) % 100;
      return [
        seat.id,
        occupied.has(seat.id) || sample < 8 ? 'booked' : sample < 13 ? 'reserved' : 'available',
      ];
    }),
  );
}

export async function confirmBooking(show, seatIds, customer, payment) {
  const commit = () => {
    // Refuse to overwrite unreadable history. Preserve unknown legacy fields.
    let history;
    try {
      history = readBookings();
    } catch {
      throw new Error('Cannot read saved tickets. Check browser storage before trying again.');
    }
    const state = inventory(show, usableBookings(history));
    const ids = [...new Set(seatIds)];
    if (!ids.length || ids.some((id) => state.get(id) !== 'available')) {
      throw new Error(
        'Some seats are no longer available for this show. Return to seat selection to pick new seats.',
      );
    }
    const token = [...crypto.getRandomValues(new Uint8Array(7))]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
    const booking = {
      id: `CV-${token}`,
      showKey: showKey(show),
      film: show.film.title,
      format: show.film.format,
      theatre: show.theatre.name,
      room: show.theatre.room,
      date: show.date,
      time: show.time,
      seats: ids,
      filmId: show.film.id,
      currency: 'INR',
      total: ids.reduce((total, id) => total + seatById.get(id).price, 0),
      customer,
      payment,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(BOOKINGS, JSON.stringify([booking, ...history]));
    try {
      sessionStorage.removeItem(DRAFT);
    } catch {
      /* The booking has already been saved. */
    }
    return booking;
  };
  return navigator.locks ? navigator.locks.request(BOOKINGS, commit) : commit();
}
