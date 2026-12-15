import popularFilms from './popular-films.json';
import { listings, publicFilm } from './releases.js';
import { cityName } from './city.js';
import { indianFilms } from './india-films.js';

const posters = import.meta.glob('../assets/posters/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
export const art = (name) => posters[`../assets/posters/${name}.webp`];

const legacyFilms = [
  {
    id: 'last-horizon',
    title: 'The Last Horizon',
    genre: 'Sci-fi',
    secondary: 'Adventure',
    language: 'English',
    rating: 'PG-13',
    minutes: 154,
    art: 'horizon',
    hero: 'horizon-wide',
    status: 'now',
    format: 'IMAX',
    logline: 'Beyond the known dunes, the last hope for a dying world lies with a lone traveler.',
    synopsis:
      'When a chain of solar storms cuts a remote desert colony off from its supply routes, a former cartographer sets out across a shifting sea of dunes. The signal she follows could guide the colony home, or lead it further into the unknown.',
  },
  {
    id: 'after-dark',
    title: 'After Dark',
    genre: 'Thriller',
    secondary: 'Crime',
    language: 'English',
    rating: 'R',
    minutes: 118,
    art: 'after-dark',
    status: 'now',
    format: 'Dolby Atmos',
    logline: 'One missing witness. One night to find out what the city is hiding.',
    synopsis:
      'A private detective follows a missing witness through a city closing ranks around a decades-old crime. With dawn approaching, the evidence points to a person she thought she could trust.',
  },
  {
    id: 'somewhere-in-june',
    title: 'Somewhere in June',
    genre: 'Romance',
    secondary: 'Drama',
    language: 'Italian',
    rating: 'PG-13',
    minutes: 106,
    art: 'june',
    status: 'now',
    format: '2D',
    logline: 'A chance meeting in Florence turns one summer into a decision about the rest of their lives.',
    synopsis:
      'Back in Florence to restore her grandmother’s apartment, an illustrator meets an architect preparing to leave the city. Over the course of a summer, their plans begin to change.',
  },
  {
    id: 'the-ascent',
    title: 'The Ascent',
    genre: 'Adventure',
    secondary: 'Drama',
    language: 'English',
    rating: 'PG-13',
    minutes: 127,
    art: 'ascent',
    status: 'now',
    format: 'IMAX',
    logline: 'On an uncharted ridge, reaching the summit is only the beginning.',
    synopsis:
      'An expedition sets out to climb an uncharted Himalayan ridge. When a storm divides the team, a guide must choose between a long-awaited summit and bringing her companions safely back.',
  },
  {
    id: 'saltwater',
    title: 'Saltwater',
    genre: 'Mystery',
    secondary: 'Drama',
    language: 'English',
    rating: 'PG-13',
    minutes: 112,
    art: 'saltwater',
    status: 'upcoming',
    format: '2D',
    release: 'January 15',
    logline: 'A letter draws a young archivist back to the coast she once called home.',
    synopsis:
      'A lighthouse keeper’s final letter sends an archivist back to the island where she grew up. As the tides expose forgotten wreckage, a gap in the island’s records begins to make sense.',
  },
  {
    id: 'blue-note',
    title: 'Blue Note',
    genre: 'Drama',
    secondary: 'Music',
    language: 'French',
    rating: 'PG',
    minutes: 101,
    art: 'blue-note',
    status: 'upcoming',
    format: 'Dolby Atmos',
    release: 'January 22',
    logline: 'A pianist returns to the club where she walked away from the stage.',
    synopsis:
      'When a small Paris jazz club announces its final weekend, a pianist returns for one last set. A recording from her first performance brings an old friendship back into her life.',
  },
];

const picks = popularFilms.map((film) => ({ ...film, status: 'now', language: 'Hindi', format: '2D' }));
export const films = [...indianFilms, ...picks];
// Rebuild only when the publisher snapshot changes or a new day starts in India.
let catalogSource, catalogDay, cachedCatalog;
export function catalogue() {
  const today = dateKey(new Date());
  if (catalogDay === today && catalogSource === listings) return cachedCatalog;
  const current = listings.current.map((item) => findFilm(item.id));
  const upcoming = listings.soon.filter((item) => item.date > today).map((item) => findFilm(item.id));
  const featured = films.slice(0, 3);
  const all = [
    ...new Map(
      [...featured, ...current, ...films.filter((f) => f.status === 'now')].map((f) => [f.id, f]),
    ).values(),
  ].slice(0, 30);
  catalogDay = today;
  catalogSource = listings;
  cachedCatalog = {
    now: all,
    theatres: current.length ? current : [films[2], films[1], picks[0], films[4], picks.at(-1)],
    upcoming: upcoming.length
      ? upcoming
      : films.filter((f) => f.status === 'upcoming' && 'releaseDate' in f && f.releaseDate > today),
  };
  return cachedCatalog;
}
export const filmArtwork = (film, wide = false) =>
  (wide ? (film.backdrop ?? film.poster ?? art(film.hero)) : film.poster) ?? art(film.art);
export const languagesFor = (film) => film.languages ?? [film.language];
export const displayTitle = (film) => [film.title, film.subtitle].filter(Boolean).join(' · ');
export const filmMetadata = (film) =>
  [
    [film.genre, film.secondary].filter(Boolean).join(' / '),
    film.minutes && duration(film.minutes),
    film.language,
  ].filter(Boolean);

const demoVenues = [
  {
    id: 'grand',
    name: 'CineView Grand',
    location: 'Lower Parel, Mumbai',
    room: 'Auditorium 01',
    times: ['12:30', '15:45', '19:00', '22:15'],
  },
  {
    id: 'park',
    name: 'CineView Parkside',
    location: 'Andheri, Mumbai',
    room: 'Auditorium 02',
    times: ['13:15', '16:30', '20:00'],
  },
];
export const theatres =
  cityName === 'Mumbai'
    ? demoVenues
    : demoVenues.map((theatre) => ({
        ...theatre,
        id: theatre.id + '-' + cityName.toLowerCase().replaceAll(' ', '-'),
        name: theatre.name + ' · ' + cityName,
        location: cityName,
      }));
export const tiers = {
  Standard: { price: 180, color: '#aeb9c1', rows: 'A–D' },
  Gold: { price: 260, color: '#f4bc56', rows: 'E–H' },
  Premium: { price: 380, color: '#f195c2', rows: 'I–L' },
};
export const defaultFilm = films[0];
const titles = new Map([...legacyFilms, ...films].map((film) => [film.id, film]));
let releaseSource;
const releases = new Map();
export function findFilm(id) {
  if (releaseSource !== listings) {
    releases.clear();
    for (const list of [listings.current, listings.soon, listings.history])
      for (const item of list) if (!releases.has(item.id)) releases.set(item.id, item);
    releaseSource = listings;
  }
  const known = titles.get(id);
  const entry = releases.get(id);
  if (!known) return entry && publicFilm(entry, dateKey(new Date()));
  if (entry?.date && entry.date > dateKey(new Date()))
    return { ...known, release: publicFilm(entry, dateKey(new Date())).release, status: 'upcoming' };
  if (
    known.status === 'upcoming' &&
    (listings.current.some((item) => item.id === id) ||
      ('releaseDate' in known && known.releaseDate <= dateKey(new Date())))
  )
    return { ...known, status: 'now' };
  return known;
}
const currencyFormatters = new Map();
export function money(amount, currency = 'INR') {
  const digits = currency === 'INR' && Number.isInteger(amount) ? 0 : 2;
  const key = currency + digits;
  if (!currencyFormatters.has(key)) {
    currencyFormatters.set(
      key,
      new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
        style: 'currency',
        currency,
        maximumFractionDigits: digits,
        minimumFractionDigits: digits,
      }),
    );
  }
  return currencyFormatters.get(key).format(amount);
}
export const duration = (min) => `${Math.floor(min / 60)}h ${min % 60}m`;
export const formatTime = (time) => {
  const [hour, minute] = time.split(':').map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
};
const cinemaDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
export const dateKey = (date) => cinemaDate.format(date);
/** @param {string} key @param {Intl.DateTimeFormatOptions} [opts] */
export const dateLabel = (key, opts = { weekday: 'short', month: 'short', day: 'numeric' }) =>
  new Intl.DateTimeFormat('en-IN', opts).format(new Date(`${key}T12:00:00`));
export const dates = () =>
  Array.from({ length: 7 }, (_, day) => {
    const date = new Date(`${dateKey(new Date())}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + day);
    return dateKey(date);
  });
export const showParams = (show) =>
  new URLSearchParams({
    film: show.film.id,
    theatre: show.theatre.id,
    date: show.date,
    time: show.time,
  }).toString();

export function getShow(search = location.search) {
  const params = new URLSearchParams(search);
  const film = findFilm(params.get('film')) ?? defaultFilm;
  const theatre = theatres.find((item) => item.id === params.get('theatre')) ?? theatres[0];
  const selectedDate = params.get('date');
  const date = dates().includes(selectedDate) ? selectedDate : dates()[0];
  const time = theatre.times.includes(params.get('time')) ? params.get('time') : theatre.times[2];
  return { film, theatre, date, time };
}
