import { saveButton, bindSaved } from './saved.js';
import { cityName, listingsFor } from './city.js';
import { clipFor, embedUrl, trailerFrame, watchUrl } from './trailers.js';
import {
  displayTitle,
  filmMetadata,
  languagesFor,
  dateLabel,
  dates,
  findFilm,
  defaultFilm,
  theatres,
  formatTime,
  money,
  showParams,
  tiers,
} from './data.js';
import { cover, chrome, icon, icons, esc } from './ui.js';

const film = findFilm(new URLSearchParams(location.search).get('film')) ?? defaultFilm;
const clip = clipFor(film);
const mediaLabel = clip?.kind ?? (clip?.file ? 'Teaser' : 'Trailer');
const requestedDay = new URLSearchParams(location.search).get('date');
let day = dates().includes(requestedDay) ? requestedDay : dates()[0];
chrome('movies');
document.title = `${film.title} | CineView`;
document.querySelector('#main').innerHTML = `
  <section class="film-hero">
    <img class="film-backdrop" src="${cover(film, true)}" alt="">
    <div class="shell">
      <div class="film-nav"><a class="back-link light" href="./movies.html${film.groups ? '?status=marvel' : film.status === 'upcoming' ? '?status=upcoming' : ''}">${icon('arrow-left')} ${film.groups ? 'Marvel collection' : 'All movies'}</a>${saveButton(film, true)}</div>
      <div class="film-overview">
        <img class="details-poster" src="${cover(film)}" alt="">
        <div><p class="eyebrow hero-label"><span></span> ${film.status === 'now' ? film.year || 'FEATURED FILM' : `COMING ${film.release.toUpperCase()}`}</p>
        <h1 class="display">${displayTitle(film)}</h1>
        <p class="hero-meta">${film.rating ? `<span class="rating">${film.rating}</span>` : ''}${filmMetadata(
          film,
        )
          .map((item) => `<span>${item}</span>`)
          .join('<b></b>')}</p>
        <p class="synopsis">${film.synopsis}</p>${film.source ? `<a class="release-details" href="${film.source}" target="_blank" rel="noopener">Film details on Bollywood Hungama ${icon('arrow-up-right')}</a>` : ''}
        ${languagesFor(film).length > 1 ? `<p class="film-languages">Available in ${languagesFor(film).join(', ')}</p>` : ''}
        <div class="hero-actions">${film.status === 'now' ? `<a href="#showtimes" class="button button-primary">${icon('ticket')} Book now</a>` : ''}
        ${clip ? `<button class="button button-ghost" id="open-trailer">${icon('play')} Watch ${mediaLabel.toLowerCase()}</button>` : ''}</div></div>
      </div>
    </div>
  </section>
  ${
    film.status === 'now'
      ? `<section class="shell showtimes" id="showtimes">
    <div class="city-heading"><h2 class="display">Showtimes</h2><button type="button" data-change-city>${icon('map-pin')} ${esc(cityName)} ${icon('chevron-down')}</button></div>
    <div id="live-listings"></div>
    <div class="demo-heading"><div><h3>3D booking demo</h3><p>Choose a sample showtime to see the view from any seat. Demo tickets can’t be used at a cinema.</p></div>
      <a class="hero-preview" id="preview-theatre" href="./booking.html?film=${film.id}&date=${day}">${icon('armchair')} Preview seats ${icon('arrow-right')}</a></div>
    <div class="date-list" aria-label="Screening date">
      ${dates()
        .map(
          (
            date,
            index,
          ) => `<button data-date="${date}" aria-label="${dateLabel(date, { weekday: 'long', month: 'long', day: 'numeric' })}" aria-pressed="${date === day}">
        <small>${index ? dateLabel(date, { weekday: 'short' }) : 'Today'}</small><strong>${dateLabel(date, { day: 'numeric' })}</strong><span>${dateLabel(date, { month: 'short' })}</span></button>`,
        )
        .join('')}
    </div>
    <div id="theatre-list"></div>
  </section>`
      : `<section class="shell showtimes"><h2 class="display">Expected ${film.release}</h2><a class="button button-outline" href="./movies.html">Browse films now showing ${icon('arrow-right')}</a></section>`
  }
  ${clip ? `<dialog id="trailer" class="teaser-dialog" aria-labelledby="trailer-title"><div><h2 id="trailer-title">${film.title} · ${mediaLabel}</h2><button id="close-trailer" class="icon-button" aria-label="Close ${mediaLabel.toLowerCase()}">${icon('x')}</button></div><div class="trailer-media" id="trailer-media"></div>${clip.youtube ? `<a class="trailer-source" href="${watchUrl(clip)}" target="_blank" rel="noopener">Open on YouTube ${icon('arrow-up-right')}</a>` : ''}</dialog>` : ''}`;

function showTheatres() {
  document.querySelector('#preview-theatre').href = './booking.html?film=' + film.id + '&date=' + day;
  document.querySelector('#theatre-list').innerHTML = theatres
    .map(
      (theatre) => `
    <article class="theatre-card">
      <div><h3>${theatre.name}</h3><p>${icon('map-pin')} ${theatre.location} · ${theatre.room}</p></div>
      <div class="theatre-times"><p>${film.format} · From ${money(tiers.Standard.price)}</p>
        <div>${theatre.times.map((time) => `<a class="showtime" href="./booking.html?${showParams({ film, theatre, date: day, time })}">${formatTime(time)}</a>`).join('')}</div>
      </div>
    </article>`,
    )
    .join('');
  icons();
}
if (film.status === 'now') {
  renderVenues();
  document.querySelector('.date-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-date]');
    if (!button) return;
    day = button.dataset.date;
    const url = new URL(location.href);
    url.searchParams.set('date', day);
    history.replaceState(history.state, '', url);
    document
      .querySelectorAll('[data-date]')
      .forEach((item) => item.setAttribute('aria-pressed', item === button));
    showTheatres();
  });
  showTheatres();
}
const dialog = document.querySelector('#trailer');
if (dialog) {
  const host = document.querySelector('#trailer-media');
  const open = () => {
    dialog.showModal();
    if (clip.file) {
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.src = clip.file;
      host.append(video);
      video.play().catch(() => {});
    } else {
      const iframe = trailerFrame(film.title);
      iframe.src = embedUrl(clip);
      host.append(iframe);
    }
  };
  document.querySelector('#open-trailer').addEventListener('click', open);
  document.querySelector('#close-trailer').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => host.replaceChildren());
  if (['#trailer', '#teaser'].includes(location.hash)) open();
}
icons();
bindSaved(document.querySelector('.film-nav'));
if (location.hash === '#showtimes')
  requestAnimationFrame(() => document.querySelector('#showtimes')?.scrollIntoView());

function renderVenues() {
  const { venues, search, maps, inox, direct } = listingsFor(cityName, film);
  const host = document.querySelector('#live-listings');
  const external = (href, label, style = '') =>
    `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" class="${style}">${esc(label)} ${icon('arrow-up-right')}</a>`;
  host.innerHTML = `
  <div class="live-actions">
   ${external(inox && direct ? inox : search(), direct ? 'Showtimes at PVR INOX' : 'Find live showtimes', 'button button-primary')}
   ${inox ? (direct ? external(search(), 'All showtimes', 'button button-outline') : external(inox, 'PVR INOX cinemas', 'button button-outline')) : ''}
   ${external(maps, 'View map', 'map-link')}
  </div>
  <p class="venue-note">Check the cinema’s website or search results for live times. Listings vary by location.</p>
  ${
    venues.length
      ? `<details class="venue-browser"><summary>${icon('clapperboard')} Multiplexes in ${esc(cityName)} <span>${venues.length}</span>${icon('chevron-down')}</summary>
  <label class="search-control">${icon('search')}<input type="search" id="venue-query" aria-label="Filter cinemas" placeholder="Search by cinema or area"></label>
  <div class="venue-list"></div><p class="venue-note">Directory listings may change. Use Maps to check more locations.</p></details>`
      : `<p class="venue-note">Use Maps for the local cinema directory in ${esc(cityName)}.</p>`
  }`;
  if (!venues.length) return;
  const input = host.querySelector('#venue-query');
  function filter() {
    const matches = venues.filter((v) => v.toLowerCase().includes(input.value.trim().toLowerCase()));
    host.querySelector('.venue-list').innerHTML =
      matches.map((v) => `<div><span>${esc(v)}</span>${external(search(v), 'Check times')}</div>`).join('') ||
      '<p>No cinemas match your search.</p>';
    icons(host);
  }
  input.oninput = filter;
  host.querySelector('.venue-browser').addEventListener('toggle', filter, { once: true });
}
