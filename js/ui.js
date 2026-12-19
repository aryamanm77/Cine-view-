import { cityName, popularCities, cityMatches, normalizeCity, detectCity, saveCity } from './city.js';
import mark from '../assets/mark.svg';
import { filmArtwork } from './data.js';

// Use the publisher's full poster and retry its catalogue thumbnail if unavailable.
const publisher = 'www.bollywoodhungama.com';
const cdn = 'media5.bollywoodhungama.in';
export const cover = (film, wide = false) => {
  const image = filmArtwork(film, wide);
  // The publisher serves full-width cover photos on its primary domain.
  return wide && film.backdrop ? image : image.replace(publisher, cdn);
};
document.addEventListener(
  'error',
  (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    const url = new URL(img.src);
    if (url.hostname === cdn) {
      url.hostname = 'stat4.bollywoodhungama.in';
      url.pathname = url.pathname.replace(/\.(jpe?g)$/, '-306x393.$1');
      img.src = url.href;
    } else if (url.hostname === 'stat4.bollywoodhungama.in') {
      url.hostname = publisher;
      url.pathname = url.pathname.replace('-306x393.', '.');
      img.src = url.href;
    } else if (img.classList.contains('hero-image') && img.dataset.poster && img.src !== img.dataset.poster) {
      img.src = img.dataset.poster;
      delete img.dataset.poster;
    } else if (img.closest('.poster-image')) {
      img.replaceWith(img.closest('.poster-image').getAttribute('aria-label').slice(5));
    } else if (img.closest('.summary-film')) img.hidden = true;
    else img.style.visibility = 'hidden';
  },
  true,
);

import {
  createIcons,
  House,
  Clapperboard,
  Film,
  MapPin,
  Ticket,
  Box,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Menu,
  X,
  CalendarDays,
  Clock3,
  Armchair,
  Maximize,
  Minimize,
  RotateCcw,
  Plus,
  Minus,
  ScanLine,
  CircleHelp,
  Monitor,
  LayoutGrid,
  Eye,
  Check,
  LockKeyhole,
  CreditCard,
  Printer,
  Download,
  Mail,
  SlidersHorizontal,
  Move,
  MousePointer2,
  Users,
  Bookmark,
  Wallet,
} from 'lucide';

export const icon = (name, extra = '') => `<i data-lucide="${name}" aria-hidden="true" ${extra}></i>`;
export function icons(root = document) {
  if (!root.querySelector('[data-lucide]')) return;
  createIcons({
    root,
    icons: {
      House,
      Clapperboard,
      Film,
      MapPin,
      Ticket,
      Box,
      Search,
      ChevronDown,
      ChevronLeft,
      ChevronRight,
      ArrowRight,
      ArrowLeft,
      ArrowUpRight,
      Play,
      Pause,
      Volume2,
      VolumeX,
      Sun,
      Moon,
      Menu,
      X,
      CalendarDays,
      Clock3,
      Armchair,
      Maximize,
      Minimize,
      RotateCcw,
      Plus,
      Minus,
      ScanLine,
      CircleHelp,
      Monitor,
      LayoutGrid,
      Eye,
      Check,
      LockKeyhole,
      CreditCard,
      Printer,
      Download,
      Mail,
      SlidersHorizontal,
      Move,
      MousePointer2,
      Users,
      Bookmark,
      Wallet,
    },
  });
  // Lucide copies the placeholder attribute to its SVG. Mark it complete
  // so later updates never replace an already rendered icon.
  for (const svg of root.querySelectorAll('svg[data-lucide]')) svg.removeAttribute('data-lucide');
}

export const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );

const logo = `<a class="brand" href="./index.html" aria-label="CineView home"><img src="${mark}" alt=""><span>Cine<b>View</b></span></a>`;
export function chrome(active = '') {
  const page = document.body.dataset.page;
  if (page === 'ticket') active = 'ticket';
  const link = (id, href, symbol, text) =>
    `<a class="nav-${id}" href="./${href}.html" ${active === id ? 'aria-current="page"' : ''}>${icon(symbol)} ${text}</a>`;
  document.querySelector('#header').innerHTML = `
    <div class="shell header-inner">
      ${logo}
      <nav class="site-nav" aria-label="Main navigation">
        ${link('home', 'index', 'house', 'Home')}
        ${link('movies', 'movies', 'clapperboard', 'Movies')}
        ${link('3d', 'booking', 'box', '3D Cinema')}
        ${link('ticket', 'ticket', 'ticket', 'My Tickets')}
      </nav>
      <div class="header-actions">
        <button type="button" class="location-link" aria-haspopup="dialog" aria-label="Choose city, currently ${esc(cityName)}">${icon('map-pin')} <span>${esc(cityName)}</span>${icon('chevron-down')}</button>
        <a class="ticket-link" href="./ticket.html" aria-label="My Tickets">${icon('ticket')} <span>My Tickets</span></a>
        ${['index', 'movies'].includes(page) ? `<button class="icon-button quick-search" aria-label="Find a movie">${icon('search')}</button>` : ''}
      </div>
    </div>`;
  let openCities;
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.location-link,[data-change-city]')) return;
    openCities ??= cityPicker();
    openCities();
  });
  document.querySelector('.quick-search')?.addEventListener('click', () => {
    const toggle = document.querySelector('.filters-toggle');
    if (toggle.getAttribute('aria-expanded') === 'false') toggle.click();
    document.querySelector('#lineup').scrollIntoView();
    document.querySelector('#query').focus({ preventScroll: true });
  });
  document.querySelector('#footer').innerHTML = `
    <div class="shell footer-inner">
      ${logo}
      <nav aria-label="Footer navigation"><a href="./movies.html">Movies</a><a href="./booking.html">3D Cinema</a><a href="./ticket.html">My Tickets</a></nav>
      <p>Demo cinema booking · ${esc(cityName)}, India</p>
    </div>`;
}

function cityPicker() {
  const modal = document.createElement('dialog');
  modal.className = 'city-picker';
  modal.setAttribute('aria-labelledby', 'city-title');
  modal.innerHTML = `<div class="city-head"><h2 id="city-title">Choose your city</h2><button type="button" aria-label="Close city picker" class="icon-button">${icon('x')}</button></div>
 <form class="city-search"><label class="search-control">${icon('search')}<input id="city-query" type="search" aria-label="Search Indian cities" placeholder="Search Indian cities" autocomplete="off" maxlength="56"></label></form>
 <button type="button" id="detect-city">${icon('map-pin')} Use my location</button>
 <p class="city-privacy">With permission, BigDataCloud uses your approximate coordinates to find your city. CineView saves only the city name.</p>
 <div role="status" id="location-status"></div>
 <h3>Popular cities</h3><div class="city-grid"></div><div class="city-list"></div>`;
  document.body.append(modal);
  const input = modal.querySelector('input'),
    detect = modal.querySelector('#detect-city'),
    status = modal.querySelector('#location-status');
  const choices = (list) =>
    list
      .map(
        (name) =>
          `<button type="button" data-city="${esc(name)}" aria-pressed="${name === cityName}">${esc(name)}</button>`,
      )
      .join('');
  const render = () => {
    const query = input.value.trim(),
      matches = cityMatches(query);
    modal.querySelector('h3').hidden = modal.querySelector('.city-grid').hidden = Boolean(query);
    const custom = normalizeCity(query);
    const extra =
      custom && !matches.includes(custom)
        ? `<button type="button" data-city="${esc(custom)}">Search in ${esc(custom)}</button>`
        : '';
    modal.querySelector('.city-list').innerHTML =
      choices(matches.filter((name) => query || !popularCities.includes(name))) + extra ||
      '<p>Enter a city name.</p>';
  };
  const choose = (value) => {
    if (!saveCity(value)) {
      status.textContent = 'Please enable browser storage and enter a city name.';
      return;
    }
    modal.close();
    if (['checkout', 'booking'].includes(document.body.dataset.page) && value !== cityName) {
      const film = new URLSearchParams(location.search).get('film') || 'ramayana';
      location.href = './movie-details.html?film=' + encodeURIComponent(film) + '#showtimes';
    } else location.reload();
  };
  let attempt = 0;
  modal.querySelector('.city-grid').innerHTML = choices(popularCities);
  modal.querySelector('.city-head button').onclick = () => modal.close();
  modal.addEventListener('close', () => {
    attempt++;
    detect.disabled = false;
  });
  modal.addEventListener('click', (e) => {
    const option = e.target.closest('[data-city]');
    if (option) choose(option.dataset.city);
  });
  modal.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const name = normalizeCity(input.value);
    const results = cityMatches(input.value);
    if (name) choose(results.find((c) => c === name) || results[0] || name);
  };
  detect.onclick = async () => {
    const current = ++attempt;
    detect.disabled = true;
    status.textContent = 'Finding your city…';
    try {
      const result = await detectCity();
      if (current === attempt && modal.open) choose(result);
    } catch (error) {
      if (current === attempt)
        status.textContent = /^(Location|Could not|City lookup|CineView|We couldn)/.test(error.message)
          ? error.message
          : 'Location lookup failed. Search for your city below.';
    } finally {
      if (current === attempt) detect.disabled = false;
    }
  };
  input.oninput = render;
  icons(modal);
  return () => {
    input.value = '';
    status.textContent = '';
    render();
    modal.showModal();
    modal.scrollTop = 0;
    input.focus({ preventScroll: true });
  };
}
