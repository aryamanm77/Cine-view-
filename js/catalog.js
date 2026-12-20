import doomBadge from '../assets/effects/doom-badge.svg?url';
import { series, titleMatcher } from './marvel.js';
import { adoptReleases, listings, refreshReleases } from './releases.js';
import { cityName, listingsFor } from './city.js';
import { savedIds, saveButton, paintSaved, bindSaved } from './saved.js';
import {
  featuredFilms as featured,
  findFilm,
  catalogue,
  displayTitle,
  filmMetadata,
  films,
  languagesFor,
} from './data.js';
import { clipFor } from './trailers.js';
import { cover, chrome, icon, icons } from './ui.js';

const home = document.body.dataset.page === 'index';
const main = document.querySelector('#main');
const cityDirectory = listingsFor(cityName, { id: '', title: '' });
let slide = 0;
const params = new URLSearchParams(location.search);
let status = ['theatres', 'upcoming', 'saved', 'marvel'].includes(params.get('status'))
  ? params.get('status')
  : 'now';
let selectedSeries = series.has(params.get('series')) ? params.get('series') : 'all';
const cards = new Map();
const bannerFilms = {
  all: 'avengers-infinity-war',
  avengers: 'avengers-endgame',
  four: 'the-fantastic-four-first-steps',
  xmen: 'x-men-apocalypse',
  mcu: 'avengers-age-of-ultron',
};
const collectionTitle = '<strong>Marvel Collection</strong>';
const bannerArt = (key) =>
  '<img alt="" loading="lazy" src="' + cover(findFilm(bannerFilms[key]), true) + '">';

chrome(home ? 'home' : 'movies');
main.innerHTML = `
  ${
    home
      ? `<section class="hero" aria-roledescription="carousel" aria-label="Featured movies">
    <div class="hero-images">${featured.map((film, i) => `<img class="hero-image" data-poster="${cover(film)}" src="${film.featureArt ?? cover(film, true)}" alt="" ${i ? 'hidden loading="lazy"' : 'fetchpriority="high"'}>`).join('')}</div>
    <div class="hero-veil"></div>
    <div class="shell hero-inner">
      <div id="hero-copy" class="hero-copy" aria-live="polite"></div>
      <div class="hero-controls">
        <div class="hero-dots" aria-label="Featured slides">${featured
          .map(
            (film, i) => `<button class="hero-dot" data-slide="${i}" aria-label="${film.title}">
          <span class="slide-name"><img loading="lazy" width="29" height="41" src="${cover(film)}" alt=""><small>0${i + 1}</small>${film.title}</span></button>`,
          )
          .join('')}</div>
        <div class="hero-arrows"><span class="slide-count" aria-hidden="true"></span><button data-direction="-1" aria-label="Previous featured movie">${icon('chevron-left')}</button><button data-direction="1" aria-label="Next featured movie">${icon('chevron-right')}</button></div>
      </div>
    </div>
  </section>`
      : ''
  }
  <section class="shell lineup" id="lineup">
    ${home ? '' : '<h1 class="display">Movies</h1>'}
    <div class="section-heading">
      <div class="lineup-tabs">
        <button data-status="now">Top 30</button><button data-status="theatres">In theatres</button><button data-status="upcoming">Coming soon</button><button data-status="saved" aria-label="Saved movies">${icon('bookmark')}<span>Saved</span></button>
        <span id="film-count" class="sr-only" role="status"></span>
      </div>
      <button class="filters-toggle icon-button" aria-label="Search and filter movies" aria-expanded="false" aria-controls="filters">${icon('sliders-horizontal')}</button>
      <div id="filters" class="lineup-filters" aria-label="Film filters">
        <label class="search-control">${icon('search')}<input type="search" id="query" placeholder="Search movies" aria-label="Search movies"></label>
        <label class="select-control"><select id="genre" aria-label="Genre"><option value="">Genres</option>${[
          ...new Set([...films.flatMap((film) => [film.genre, film.secondary]), 'New release']),
        ]
          .sort()
          .map((genre) => `<option>${genre}</option>`)
          .join('')}</select>${icon('chevron-down')}</label>
        <label class="select-control"><select id="language" aria-label="Language"><option value="">Languages</option>${[
          ...new Set(films.flatMap(languagesFor)),
        ]
          .sort()
          .map((lang) => `<option>${lang}</option>`)
          .join('')}</select>${icon('chevron-down')}</label>
      </div>
    </div>
    <a class="marvel-strip" id="open-marvel" href="./movies.html?status=marvel">
      ${bannerArt('all')}<div>${collectionTitle}<small>${catalogue().marvel.length} films · Explore all</small></div>${icon('arrow-right')}
    </a>
    <section id="marvel-series" aria-label="Marvel collection" hidden>
      <div class="marvel-strip">${bannerArt(selectedSeries)}<div>${collectionTitle}<small id="marvel-count"></small></div></div>
      <div class="series-filters" role="group" aria-label="Marvel series">
        ${[...series].map(([key, label]) => `<button type="button" data-series="${key}" aria-pressed="false">${label}</button>`).join('')}
      </div>
    </section>
    <div id="filter-summary" hidden><span></span><button type="button" id="clear-filters">Clear filters ${icon('x')}</button></div>
    <div id="release-source" class="source-note" hidden><span></span><a target="_blank" rel="noopener noreferrer" href="${cityDirectory.inox || cityDirectory.search()}">Local showtimes ${icon('arrow-up-right')}</a></div>
    <div class="poster-grid" id="posters"></div>
  </section>
  <section class="experience"><div class="shell experience-inner">
    <span class="experience-icon">${icon('armchair')}</span>
    <div><p class="eyebrow"><span></span> 3D CINEMA</p><h2 class="display">Preview your seat</h2><p>Look around the auditorium and play the trailer from your chosen seat.</p></div>
    <a class="button button-primary" href="./booking.html">${icon('box')} Explore in 3D ${icon('arrow-up-right')}</a>
  </div></section>`;

const filtersToggle = document.querySelector('.filters-toggle');
filtersToggle.addEventListener('click', () => {
  filtersToggle.setAttribute('aria-expanded', filtersToggle.getAttribute('aria-expanded') !== 'true');
});

function renderSlide() {
  const film = featured[slide];
  const clip = clipFor(film);
  document.querySelectorAll('.hero-image').forEach((img, i) => (img.hidden = i !== slide));
  document.querySelectorAll('.hero-dot').forEach((dot, i) => dot.setAttribute('aria-pressed', i === slide));
  document.querySelector('.hero').dataset.film = film.id;
  document.querySelector('.slide-count').innerHTML = `<b>0${slide + 1}</b> / 0${featured.length}`;
  document.querySelector('#hero-copy').innerHTML = `
    <p class="hero-label"><span></span> Featured film</p>
    <h1>${film.title}${film.subtitle ? ` <small>${film.subtitle}</small>` : ''}</h1>
    <p class="hero-meta"><span class="rating">${film.format}</span>${filmMetadata(film)
      .map((item) => `<span>${item.replace(' / ', ', ')}</span>`)
      .join('<b></b>')}</p>
    <p class="hero-story">${film.logline}</p>
    <div class="hero-actions"><a class="button button-primary" href="./movie-details.html?film=${film.id}#showtimes">${icon('ticket')} Book tickets</a>
    <a class="button button-ghost" href="./movie-details.html?film=${film.id}${clip ? '#trailer' : ''}">${icon(clip ? 'play' : 'arrow-up-right')} ${clip ? 'Watch trailer' : 'Film details'}</a></div>
    <a class="hero-preview" href="./booking.html?film=${film.id}">${icon('armchair')} Preview seats in 3D ${icon('arrow-right')}</a>
    ${film.id === 'avengers-doomsday-english' ? `<button type="button" id="play-effect" aria-haspopup="dialog" aria-label="Play Doomsday animation" title="Play Doomsday animation"><img src="${doomBadge}" width="42" height="42" alt="" /></button>` : ''}
    <span class="sr-only" id="doom-launch-status" role="status"></span>`;
  const copy = document.querySelector('#hero-copy');
  if (film.titleArt) {
    // Keep the text heading available during loading and on CDN failure.
    const title = copy.querySelector('h1');
    const logo = new Image();
    logo.alt = '';
    logo.addEventListener('load', () => title.classList.add('art-ready'), { once: true });
    title.classList.add('film-title-art');
    title.append(logo);
    logo.src = film.titleArt;
  }
  icons(copy);
}

const filterIds = ['query', 'genre', 'language'];
for (const id of filterIds) {
  const input = document.getElementById(id);
  input.value = params.get(id) || '';
  if (!input.value) input.value = '';
}
const grid = document.querySelector('#posters');
const summary = document.querySelector('#filter-summary');
document.querySelector('#clear-filters').addEventListener('click', () => {
  for (const id of filterIds) document.getElementById(id).value = '';
  selectedSeries = 'all';
  renderFilms();
  const query = document.querySelector('#query');
  (query.offsetWidth ? query : filtersToggle).focus();
});
function renderFilms() {
  const search = document.querySelector('#query').value.trim().toLowerCase();
  const matches = titleMatcher(search);
  const marvel = status === 'marvel';
  document.querySelector('#open-marvel').hidden = status !== 'now' || Boolean(search);
  document.querySelector('#marvel-series').hidden = !marvel;
  if (!home) {
    const title = marvel ? 'Marvel Collection | CineView' : 'Movies | CineView';
    if (document.title !== title) document.title = title;
  }
  if (marvel) {
    const image = document.querySelector('#marvel-series img');
    const next = cover(findFilm(bannerFilms[selectedSeries]), true);
    if (image.src !== next) {
      image.style.visibility = '';
      image.src = next;
    }
    document
      .querySelectorAll('[data-series]')
      .forEach((button) => button.setAttribute('aria-pressed', button.dataset.series === selectedSeries));
  }
  const genre = document.querySelector('#genre').value;
  const language = document.querySelector('#language').value;
  filtersToggle.classList.toggle('filtered', Boolean(search || genre || language));
  const pool =
    status === 'saved'
      ? savedIds().map(findFilm).filter(Boolean)
      : catalogue()[status === 'now' && search ? 'search' : status];
  const source = document.querySelector('#release-source');
  source.hidden = status === 'now' || status === 'saved' || marvel;
  if (!source.hidden) {
    const stamp = listings.updated
      ? new Intl.DateTimeFormat('en-IN', {
          day: 'numeric',
          month: 'short',
          hour: 'numeric',
          minute: 'numeric',
        }).format(listings.updated)
      : '';
    const note = stamp
      ? 'Bollywood Hungama · Checked ' + stamp
      : 'Saved selection · Check current availability';
    source.querySelector('span').textContent =
      note + (status === 'theatres' ? ' · National selection. Check times in ' + cityName + '.' : '');
    source.querySelector('a').hidden = status !== 'theatres';
  }
  const matching = pool.filter(
    (film) =>
      (!marvel || selectedSeries === 'all' || film.groups.includes(selectedSeries)) &&
      matches(film, displayTitle(film)) &&
      (!genre || [film.genre, film.secondary].includes(genre)) &&
      (!language || languagesFor(film).includes(language)),
  );
  document
    .querySelectorAll('[data-status]')
    .forEach((button) => button.setAttribute('aria-pressed', button.dataset.status === status));
  document.querySelector('#film-count').textContent =
    `${matching.length} ${matching.length === 1 ? 'film' : 'films'}`;
  if (marvel) {
    const count = document.querySelector('#film-count').textContent;
    document.querySelector('#marvel-count').textContent =
      count + ' · ' + (selectedSeries === 'mcu' ? 'Marvel Cinematic Universe' : 'By release year');
  }
  const filtered = [search, genre, language].filter(Boolean);
  summary.hidden = !filtered.length;
  summary.querySelector('span').textContent =
    document.querySelector('#film-count').textContent + ' · ' + filtered.join(' / ');
  // Preserve the current result set on Back, including browsers without BFCache.
  const url = new URL(location.href);
  for (const id of filterIds) {
    const value = document.getElementById(id).value;
    if (value) url.searchParams.set(id, value);
    else url.searchParams.delete(id);
  }
  if (status === 'now') url.searchParams.delete('status');
  else url.searchParams.set('status', status);
  if (marvel && selectedSeries !== 'all') url.searchParams.set('series', selectedSeries);
  else url.searchParams.delete('series');
  if (url.href !== location.href) {
    // Safari can rate-limit history writes during rapid typing.
    try {
      history.replaceState(history.state, '', url);
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
    }
  }
  // Reuse decoded posters and their controls when narrowing or clearing a search.
  const results = matching.map((film) => {
    const upcoming = status === 'upcoming' || film.status === 'upcoming';
    // A publisher snapshot replaces full records. Use a short key in the
    // typing path, and compare record identity only when the source changes.
    const key = (upcoming ? 'soon:' : 'now:') + film.id;
    const cached = cards.get(key);
    if (
      cached &&
      cached.film !== film &&
      (cached.film.title !== film.title ||
        cached.film.format !== film.format ||
        cached.film.release !== film.release ||
        cached.film.genre !== film.genre ||
        cached.film.language !== film.language ||
        cached.film.year !== film.year ||
        cover(cached.film) !== cover(film))
    )
      cards.delete(key);
    if (!cards.has(key)) {
      const template = document.createElement('template');
      template.innerHTML = `    <article class="poster-card">
      <a class="poster-image" href="./movie-details.html?film=${film.id}" aria-label="View ${film.title}">
        <img src="${cover(film)}" alt="" decoding="async" loading="lazy" width="445" height="665">
        <span class="format-chip">${upcoming ? film.release : film.format}</span>

      </a>
      ${saveButton(film)}
      <div class="poster-copy"><div><h3><a href="./movie-details.html?film=${film.id}">${film.title}</a></h3><p>${[film.genre, film.language, film.year].filter(Boolean).join(' · ')}</p></div>
      <a class="poster-action" href="./movie-details.html?film=${film.id}${!upcoming ? '#showtimes' : ''}" aria-label="${!upcoming ? 'Find showtimes for' : 'View details for'} ${film.title}">${icon('arrow-up-right')}</a></div>
    </article>`;
      cards.set(key, { card: template.content.firstElementChild, film });
    }
    return cards.get(key).card;
  });
  if (!results.length) {
    if (status === 'saved' && !pool.length) {
      grid.innerHTML =
        '<div class="empty-state">' +
        icon('bookmark') +
        '<h3>No saved movies yet</h3><p>Use the bookmark on a poster to keep it here on this device.</p><button class="button button-outline">Browse movies</button></div>';
      grid.querySelector('button').onclick = () => {
        const top = document.querySelector('[data-status=now]');
        top.click();
        top.focus();
      };
    } else if (!grid.querySelector('.empty-state') || grid.querySelector('.empty-state button'))
      grid.innerHTML =
        '<div class="empty-state"><h3>No films match those filters.</h3><p>Try a different title, genre or language.</p></div>';
  } else {
    const keep = new Set(results);
    for (const node of Array.from(grid.children)) if (!keep.has(node)) node.remove();
    results.forEach((card, index) => {
      if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index] || null);
    });
  }
  for (const [key, { card }] of cards) {
    if (cards.size <= 90) break;
    if (!card.isConnected) cards.delete(key);
  }
  icons(grid);
}

const doomSeenKey = 'cineview.doomsday.seen';
let doomSeen = false;

function hasSeenDoomsday() {
  if (doomSeen) return true;
  for (const storage of ['localStorage', 'sessionStorage']) {
    try {
      if (window[storage].getItem(doomSeenKey) === '1') return true;
    } catch {
      // Storage may be unavailable in some browser privacy modes.
    }
  }
  return false;
}

function rememberDoomsday() {
  doomSeen = true;
  for (const storage of ['localStorage', 'sessionStorage']) {
    try {
      window[storage].setItem(doomSeenKey, '1');
      return;
    } catch {
      // Try session storage if the persistent write fails.
    }
  }
}

function canAutoPlayDoomsday() {
  const navigation = performance.getEntriesByType('navigation')[0];
  return !hasSeenDoomsday() &&
    navigation?.type !== 'back_forward' &&
    !location.hash &&
    status === 'now' &&
    !filterIds.some((id) => document.getElementById(id).value);
}

async function launchDoomsday(button, automatic = false) {
  if (button.hasAttribute('aria-busy') || document.querySelector('.doom-effect[open]')) return;
  button.setAttribute('aria-busy', 'true');
  const showtimes = document.querySelector('.hero-actions a').href;
  const status = document.querySelector('#doom-launch-status');
  status.textContent = '';
  try {
    const { playEffect } = await import('./doomsday.js');
    if (!button.isConnected || (automatic && !canAutoPlayDoomsday())) return;
    playEffect(showtimes);
    rememberDoomsday();
  } catch (error) {
    if (!automatic) status.textContent = 'Doomsday animation could not load. Try again.';
    console.warn('Doomsday animation unavailable', error);
  } finally {
    button.removeAttribute('aria-busy');
  }
}

if (home) {
  document.querySelector('.hero-controls').addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    slide =
      btn.dataset.slide !== undefined
        ? Number(btn.dataset.slide)
        : (slide + Number(btn.dataset.direction) + featured.length) % featured.length;
    renderSlide();
  });
  let start;
  const hero = document.querySelector('.hero');
  hero.addEventListener('click', (event) => {
    const button = event.target.closest('#play-effect');
    if (button) launchDoomsday(button);
  });
  hero.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || !event.target.closest('.hero-controls')) return;
    event.preventDefault();
    slide = (slide + (event.key === 'ArrowRight' ? 1 : -1) + featured.length) % featured.length;
    renderSlide();
    document.querySelector('[data-slide="' + slide + '"]').focus({ preventScroll: true });
  });
  hero.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    },
    { passive: true },
  );
  hero.addEventListener(
    'touchend',
    (event) => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) {
        slide = (slide + (dx < 0 ? 1 : -1) + featured.length) % featured.length;
        renderSlide();
      }
      start = null;
    },
    { passive: true },
  );
  renderSlide();
  const launchButton = hero.querySelector('#play-effect');
  if (launchButton && canAutoPlayDoomsday()) launchDoomsday(launchButton, true);
}
document.querySelector('.series-filters').addEventListener('click', (event) => {
  const button = event.target.closest('[data-series]');
  if (!button) return;
  selectedSeries = button.dataset.series;
  renderFilms();
});
document.querySelector('.lineup-tabs').addEventListener('click', (event) => {
  const tab = event.target.closest('[data-status]');
  if (!tab) return;
  status = tab.dataset.status;
  renderFilms();
});
document.querySelector('#query').addEventListener('input', renderFilms);
for (const id of ['genre', 'language']) document.getElementById(id).addEventListener('change', renderFilms);
icons();
renderFilms();
bindSaved(grid, () => {
  for (const { card } of cards.values()) if (!card.isConnected) paintSaved(card);
  if (status !== 'saved') return;
  const focus = document.activeElement;
  const index = Array.from(grid.querySelectorAll('[data-save]')).indexOf(focus);
  renderFilms();
  if (index >= 0 && !focus.isConnected) {
    const remaining = grid.querySelectorAll('[data-save]');
    (
      remaining[Math.min(remaining.length - 1, index)] || document.querySelector('[data-status=saved]')
    ).focus();
  }
});

let timer;
let visibleCatalog = catalogue();
function syncCatalogue() {
  clearTimeout(timer);
  if (document.hidden) return;
  const update = () => {
    const current = catalogue();
    if (current === visibleCatalog) return;
    visibleCatalog = current;
    renderFilms();
  };
  update();
  refreshReleases(update);
  timer = setTimeout(syncCatalogue, 3600000);
}
window.addEventListener('storage', (event) => {
  if (adoptReleases(event)) syncCatalogue();
});
window.addEventListener('pagehide', () => clearTimeout(timer));
window.addEventListener('pageshow', syncCatalogue);
document.addEventListener('visibilitychange', syncCatalogue);
syncCatalogue();
