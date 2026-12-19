// Publisher data is untrusted. Keep only a plain title, a safe slug, a date and a poster URL.
const feedURL = 'https://www.bollywoodhungama.com/movies/';
const cacheKey = 'cineview.releases.v2';
const interval = 60 * 60 * 1000;

function isDate(key) {
  const date = new Date(key + 'T12:00:00Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === key;
}
function validItem(item) {
  return (
    item &&
    typeof item.id === 'string' &&
    typeof item.poster === 'string' &&
    typeof item.title === 'string' &&
    item.title.length <= 100 &&
    !/[<>"\x00-\x1f]/.test(item.title) &&
    /^[a-z0-9-]{1,110}$/.test(item.id) &&
    /^https:\/\/(?:media|stat)\d+\.bollywoodhungama\.in\/wp-content\/uploads\/[\w./%+()-]+\.(?:jpe?g|webp|png)$/i.test(
      item.poster,
    ) &&
    (!item.date ||
      (typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date) && isDate(item.date)))
  );
}
function readCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey));
    if (
      saved &&
      Number.isFinite(saved.updated) &&
      saved.updated >= 0 &&
      saved.updated <= Date.now() &&
      ['current', 'soon', 'history'].every((key) => Array.isArray(saved[key]) && saved[key].every(validItem))
    )
      return saved;
  } catch {
    /* Storage is optional. */
  }
  return { current: [], soon: [], history: [], updated: 0 };
}
export let listings = readCache();

function readSection(source, id) {
  const fragment = source.split('id="' + id + '"')[1]?.split('</section>')[0] || '';
  // A template keeps embedded scripts and external resources inert.
  const template = document.createElement('template');
  template.innerHTML = fragment.slice(fragment.indexOf('>') + 1);
  return [...template.content.querySelectorAll('.bh-movie-box')]
    .map((card) => {
      const link = card.querySelector('a[title][href*="/movie/"]');
      const id = link?.getAttribute('href')?.match(/\/movie\/([a-z0-9-]+)\/$/)?.[1] || '';
      const title = link?.getAttribute('title')?.trim() || '';
      const date = card.querySelector('time')?.getAttribute('datetime')?.slice(0, 10) || '';
      const image = card.querySelector('img[data-src]')?.getAttribute('data-src') || '';
      const poster = image.replace(/-\d+x\d+(?=\.[^.]+$)/, '').replace(/\/\/stat\d+\./, '//media5.');
      return { id, title, poster, date };
    })
    .filter((item) => item.title && item.id && validItem(item));
}
// Use snapshots by reference. New data from this tab or another tab
// invalidates the derived catalogue without making a copy on each search.
export function adoptReleases(event) {
  if (event.key !== cacheKey && event.key !== null) return false;
  const next = readCache();
  if (event.newValue && next.updated <= listings.updated) return false;
  listings = next;
  return true;
}

let busy = false;
export async function refreshReleases(onUpdate) {
  if (busy || Date.now() - listings.updated < interval) return;
  busy = true;
  try {
    const response = await fetch(feedURL, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-cache',
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return;
    const html = await response.text();
    const current = readSection(html, 'bh-in-theatres-section');
    const soon = readSection(html, 'bh-movies-up-coming').filter((item) => item.date);
    if (!current.length || !soon.length) return;
    const history = Array.from(
      new Map([...listings.history, ...current, ...soon].map((item) => [item.id, item])).values(),
    ).slice(-140);
    const next = { current, soon, history, updated: Date.now() };
    try {
      localStorage.setItem(cacheKey, JSON.stringify(next));
    } catch {
      // Private browsing may disable writes. The current tab can still
      // display the validated feed and use its in-memory refresh timestamp.
    }
    listings = next;
    onUpdate();
  } catch {
    /* Keep the last valid catalogue when the publisher is unreachable. */
  } finally {
    busy = false;
  }
}
const releaseDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
export function publicFilm(entry, today) {
  const upcoming = entry.date && entry.date > today;
  const release = entry.date ? releaseDate.format(new Date(entry.date + 'T12:00:00')) : '';
  return {
    id: entry.id,
    year: entry.date ? Number(entry.date.slice(0, 4)) : undefined,
    title: entry.title,
    poster: entry.poster,
    release,
    status: upcoming ? 'upcoming' : 'now',
    language: entry.id.endsWith('-english') ? 'English' : 'Hindi',
    genre: 'New release',
    format: '2D',
    source: 'https://www.bollywoodhungama.com/movie/' + entry.id + '/',
    synopsis: upcoming
      ? 'Scheduled for release on ' + release + '.'
      : 'Listed by Bollywood Hungama. Check local screenings and language options below.',
  };
}
