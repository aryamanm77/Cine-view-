import records from './marvel-films.json';

// The 2026 releases already have booking IDs, artwork and trailer data.
const existing = new Map([
  ['avengers-doomsday-english', ['mcu', 'avengers']],
  ['spider-man-brand-new-day-english', ['mcu']],
]);
export function tagMarvel(film) {
  const groups = existing.get(film.id);
  return groups ? { ...film, groups } : film;
}
export const marvelFilms = records.map(({ imdb, youtube, ...film }) => ({
  ...film,
  language: 'English',
  format: '2D',
  genre: 'Action',
  status: film.release ? 'upcoming' : 'now',
  poster: 'https://images.metahub.space/poster/medium/' + imdb + '/img',
  backdrop: 'https://images.metahub.space/background/medium/' + imdb + '/img',
  trailer: youtube ? { youtube, source: 'https://www.youtube.com/watch?v=' + youtube } : null,
}));

export const series = new Map([
  ['all', 'All films'],
  ['avengers', 'Avengers'],
  ['xmen', 'X-Men'],
  ['four', 'Fantastic Four'],
  ['mcu', 'MCU'],
]);
const aliases = new Map([
  ['marvel', 'all'],
  ['marvelstudios', 'mcu'],
  ['mcu', 'mcu'],
  ['marvelcinematicuniverse', 'mcu'],
  ['avengers', 'avengers'],
  ['xmen', 'xmen'],
  ['fantasticfour', 'four'],
  ['fantastic4', 'four'],
]);
const normalize = (s) => s.toLowerCase().replace(/[.\s:’'\-]+/g, '');
export function titleMatcher(query) {
  const key = normalize(query) || query;
  const group = aliases.get(key);
  return (film, title) => {
    if (film.groups && group) return group === 'all' || film.groups.includes(group);
    return normalize(title).includes(key);
  };
}
