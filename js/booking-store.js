import { seatById, seats } from './seats.js';

const BOOKINGS = 'cineview.bookings.v1';
const DRAFT = 'cineview.draft.v1';
const get = (store, key, fallback) => {
  try {
    return JSON.parse(store.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const getBookings = () => get(localStorage, BOOKINGS, []);
export const getDraft = () => get(sessionStorage, DRAFT, null);
export const setDraft = (draft) => sessionStorage.setItem(DRAFT, JSON.stringify(draft));
export const showKey = (show) => `${show.film.id}|${show.theatre.id}|${show.date}|${show.time}`;

export function inventory(show) {
  const key = showKey(show);
  const occupied = new Set(
    getBookings()
      .filter((booking) => booking.showKey === key)
      .flatMap((booking) => booking.seats),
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
    const state = inventory(show);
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
    localStorage.setItem(BOOKINGS, JSON.stringify([booking, ...getBookings()]));
    try {
      sessionStorage.removeItem(DRAFT);
    } catch {
      /* The booking has already been saved. */
    }
    return booking;
  };
  return navigator.locks ? navigator.locks.request(BOOKINGS, commit) : commit();
}
