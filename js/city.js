import directory from './cinemas.json';
export const slug = (city) => city.toLowerCase().replaceAll(' ', '-');
const aliases = {
  bangalore: 'Bengaluru',
  'new delhi': 'Delhi',
  'delhi ncr': 'Delhi',
  calcutta: 'Kolkata',
  bombay: 'Mumbai',
  madras: 'Chennai',
  gurgaon: 'Gurugram',
  mysore: 'Mysuru',
  kochin: 'Kochi',
  cochin: 'Kochi',
  ernakulam: 'Kochi',
  mangaluru: 'Mangalore',
  thiruvananthapuram: 'Trivandrum',
  visakhapatnam: 'Vizag',
  pondicherry: 'Pondicherry',
  puducherry: 'Pondicherry',
  allahabad: 'Prayagraj',
  hubballi: 'Hubli',
  machilipatnam: 'Machillipatnam',
};
const key = 'cineview.location.v1';
const pretty = (name) => name.toLowerCase().replace(/(^| )[a-z]/g, (c) => c.toUpperCase());
export const cities = [
  ...new Set([
    ...Object.keys(directory.venues),
    ...directory.chains.map((s) => pretty(s.replaceAll('-', ' '))),
  ]),
].sort();
export const popularCities = [
  'Mumbai',
  'Delhi',
  'Bengaluru',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Kolkata',
  'Ahmedabad',
  'Kochi',
];
export function normalizeCity(value) {
  if (typeof value !== 'string') return '';
  const cleaned = value.trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}][\p{L}\p{M} .-]{1,55}$/u.test(cleaned)) return '';
  return (
    (Object.hasOwn(aliases, cleaned.toLowerCase()) && aliases[cleaned.toLowerCase()]) ||
    cities.find((c) => c.toLowerCase() === cleaned.toLowerCase()) ||
    pretty(cleaned)
  );
}
export function readCity() {
  try {
    return normalizeCity(localStorage.getItem(key));
  } catch {
    return '';
  }
}
export const cityName = readCity() || 'Mumbai';
export function saveCity(city) {
  const value = normalizeCity(city);
  if (!value) return false;
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
export function cityMatches(query) {
  const q = query.toLowerCase().trim();
  return cities.filter(
    (city) =>
      city.toLowerCase().includes(q) ||
      Object.entries(aliases).some(([name, alias]) => alias === city && name.startsWith(q)),
  );
}

export async function detectCity() {
  if (!navigator.geolocation) throw new Error('Location is unavailable. Search for your city instead.');
  const location = await new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) =>
        reject(
          new Error(
            error.code === 1
              ? 'Location access is off. Choose a city below or enable location in your browser.'
              : 'Could not get a location. Search for your city below.',
          ),
        ),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 120000 },
    ),
  );
  // Send only rounded coordinates for a city lookup. Never store the coordinates.
  const params = new URLSearchParams({
    latitude: location.coords.latitude.toFixed(3),
    longitude: location.coords.longitude.toFixed(3),
    localityLanguage: 'en',
  });
  const response = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?' + params, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw new Error('City lookup unavailable. Please choose your city.');
  const data = await response.json();
  if (data.countryCode !== 'IN') throw new Error('CineView covers India. Choose an Indian city below.');
  const city = normalizeCity(data.city || data.locality);
  if (!city) throw new Error('We couldn’t identify your city. Select it below.');
  return city;
}

export function listingsFor(city, film) {
  const code = slug(city);
  const venues = directory.venues[city] || [];
  const path = directory.sessions[code]?.[film.id];
  const chain = directory.chains.includes(code);
  const inox = path
    ? 'https://www.inoxmovies.com/moviesessions/' + code + '/' + path
    : chain
      ? 'https://www.inoxmovies.com/cinemas/' + code
      : null;
  const search = (venue) =>
    'https://www.google.com/search?' +
    new URLSearchParams({ q: [film.title, venue, city, 'India movie showtimes'].filter(Boolean).join(' ') });
  return {
    venues,
    inox,
    direct: Boolean(path),
    search,
    maps:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('multiplex cinemas in ' + city + ', India'),
  };
}
