import { ticketCalendar } from './calendar.js';
import '../css/checkout.css';
import { dateLabel, findFilm, films, formatTime, money } from './data.js';
import { getBookings } from './booking-store.js';
import { cover, chrome, esc, icon, icons } from './ui.js';

chrome();
const main = document.querySelector('#main');
const bookings = getBookings();
const requested = new URLSearchParams(location.search).get('id');
const booking = bookings.find((item) => item.id === requested);
// Ticket pages may be restored after another tab or the checkout changes storage.
window.addEventListener('pageshow', (event) => {
  if (event.persisted && JSON.stringify(getBookings()) !== JSON.stringify(bookings)) location.reload();
});
const totalFor = (item) => money(item.total, /^[A-Z]{3}$/.test(item.currency) ? item.currency : 'USD');
const ticketDate = (item) =>
  dateLabel(item.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
function filmOf(item) {
  const key = typeof item.showKey === 'string' ? item.showKey.split('|')[0] : undefined;
  return findFilm(item.filmId ?? key) ?? films.find((entry) => entry.title === item.film);
}
function historyRow(item) {
  const film = filmOf(item);
  return `<a href="./ticket.html?id=${encodeURIComponent(item.id)}">
    <span class="ticket-list-icon">${icon('ticket')}${film ? `<img width="58" height="82" loading="lazy" src="${cover(film)}" alt="">` : ''}</span>
    <div><h2>${esc(item.film)}</h2><p>${ticketDate(item)} · ${formatTime(item.time)}</p>
      <p>${item.theatre ? esc(item.theatre) + ' · ' : ''}Seats ${esc(item.seats.join(', '))}</p></div>${icon('arrow-right')}
  </a>`;
}
if (booking) {
  renderTicket(booking);
} else {
  main.innerHTML = `<section class="shell flow">
    <a class="back-link" href="./movies.html">${icon('arrow-left')} Browse movies</a>
    <p class="eyebrow"><span></span> YOUR CINEMA</p><h1 class="display">My tickets</h1>
    ${requested ? '<p class="flow-message" role="status">That booking could not be found in this browser.</p>' : ''}
    ${
      bookings.length
        ? `<div class="ticket-list">${bookings.map(historyRow).join('')}</div>`
        : `<div class="empty-state flow-empty">${icon('ticket')}<h2>No tickets yet</h2><p>Tickets booked in this browser will appear here.</p><a class="button button-primary" href="./movies.html">Find a movie ${icon('arrow-right')}</a></div>`
    }
  </section>`;
}
icons();

async function renderTicket(item) {
  const film = filmOf(item);
  main.innerHTML = `<section class="shell flow ticket-flow">
    <a href="./ticket.html" class="back-link">${icon('arrow-left')} My tickets</a>
    <p class="eyebrow"><span></span> BOOKING CONFIRMED</p><h1 class="display">Your ticket</h1>
    <article class="digital-ticket">
      <div class="ticket-banner">
        ${film ? `<img src="${cover(film, true)}" alt="">` : ''}
        <div><span>CINEVIEW · DEMO TICKET</span><h2 class="display">${esc(item.film)}</h2><p>${esc(item.format)} · ${esc(item.theatre)}</p></div>
      </div>
      <div class="ticket-content">
        <div class="ticket-information">
          <dl><div><dt>Showtime</dt><dd>${ticketDate(item)}<br>${formatTime(item.time)}</dd></div>
            <div><dt>Auditorium</dt><dd>${esc(item.room)}</dd></div><div><dt>Seats</dt><dd>${esc(item.seats.join(', '))}</dd></div>
            <div><dt>Total</dt><dd>${totalFor(item)}</dd></div><div><dt>Guest</dt><dd>${esc(item.customer?.name ?? 'Guest')}</dd></div>
            <div><dt>Booking ID</dt><dd>${esc(item.id)}</dd></div></dl>
        </div>
        <div class="ticket-code"><img id="qr" hidden width="156" height="156" alt="QR code for booking ${esc(item.id)}"><p id="qr-message" role="status"></p></div>
      </div>
    </article>
    <div class="ticket-actions">
      <button class="button button-primary" id="download" disabled>${icon('download')} Download ticket</button>
      <button class="button button-outline" id="print" disabled>${icon('printer')} Print ticket</button>
    </div>
  </section>`;
  const calendar = ticketCalendar(item, film?.minutes);
  if (calendar) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }));
    window.addEventListener('pagehide', (event) => {
      if (!event.persisted) URL.revokeObjectURL(link.href);
    });
    link.download = 'CineView-' + item.id + '.ics';
    link.className = 'button button-outline';
    link.innerHTML = icon('calendar-days') + ' Add to calendar';
    document.querySelector('.ticket-actions').append(link);
  }
  const download = document.querySelector('#download');
  const print = document.querySelector('#print');
  const qr = document.querySelector('#qr');
  try {
    const { default: QRCode } = await import('qrcode');
    qr.src = await QRCode.toDataURL(item.id, { width: 360, margin: 3, errorCorrectionLevel: 'M' });
    await qr.decode();
    qr.hidden = false;
    download.disabled = false;
    print.disabled = false;
    print.addEventListener('click', () => window.print());
    download.addEventListener('click', () => saveTicket(item, qr));
  } catch {
    document.querySelector('#qr-message').textContent =
      'The QR code could not be displayed. Your booking ID is listed on the ticket.';
    print.disabled = false;
    print.addEventListener('click', () => window.print());
  }
}

function saveTicket(item, qr) {
  const canvas = document.createElement('canvas');
  canvas.width = 1050;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const maxWidth = 525;
  const seatLines = [];
  ctx.font = 'bold 26px Arial';
  for (const id of item.seats) {
    const previous = seatLines.at(-1);
    const next = previous ? `${previous}, ${id}` : id;
    if (!previous || ctx.measureText(next).width > maxWidth) seatLines.push(id);
    else seatLines[seatLines.length - 1] = next;
  }
  canvas.height = 825 + Math.max(0, seatLines.length - 1) * 31;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1050, canvas.height);
  ctx.fillStyle = '#121318';
  ctx.fillRect(0, 0, 1050, 239);
  ctx.fillStyle = '#ff6875';
  ctx.font = 'bold 24px Arial';
  ctx.fillText('CINEVIEW  /  DEMO TICKET', 62, 66);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 62px Arial';
  ctx.fillText(item.film, 62, 151, 920);
  ctx.font = '29px Arial';
  ctx.fillText(`${item.format} · ${item.theatre}`, 62, 201, 920);
  const data = [
    ['SHOWTIME', `${ticketDate(item)} · ${formatTime(item.time)}`],
    ['AUDITORIUM', item.room],
    ['SEATS', item.seats.join(', ')],
    ['DEMO TOTAL', totalFor(item)],
    ['GUEST', item.customer?.name ?? 'Guest'],
    ['BOOKING ID', item.id],
  ];
  let y = 300;
  for (const [label, value] of data) {
    ctx.fillStyle = '#b82034';
    ctx.font = 'bold 17px Arial';
    ctx.fillText(label, 62, y);
    ctx.fillStyle = '#111217';
    ctx.font = 'bold 26px Arial';
    const lines = label === 'SEATS' ? seatLines : [value];
    lines.forEach((line, index) => ctx.fillText(line, 62, y + 34 + index * 31, maxWidth));
    y += 83 + Math.max(0, lines.length - 1) * 31;
  }
  ctx.drawImage(qr, 645, 330, 325, 325);
  ctx.fillStyle = '#555660';
  ctx.font = '23px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(item.id, 807, 696);
  canvas.toBlob((blob) => {
    if (!blob) {
      document.querySelector('#qr-message').textContent = 'Could not save the image. Try Print ticket.';
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CineView-${item.id}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
