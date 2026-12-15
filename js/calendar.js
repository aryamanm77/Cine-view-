// RFC 5545. Keep demo events private, in IST, with no guest details.
const timestamp = (date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
const escapeText = (value) =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n?|\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
function fold(line) {
  const encoder = new TextEncoder();
  let length = 0,
    output = '';
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (length + bytes > 75) {
      output += '\r\n ';
      length = 1;
    }
    length += bytes;
    output += char;
  }
  return output;
}

export function ticketCalendar(ticket, minutes) {
  if (ticket.currency !== 'INR' || !/^\d\d:\d\d$/.test(ticket.time)) return null;
  const start = new Date(ticket.date + 'T' + ticket.time + ':00+05:30');
  if (!Number.isFinite(start.valueOf())) return null;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CineView//Cinema demo//EN',
    'BEGIN:VEVENT',
    'UID:' + escapeText(ticket.id) + '@cineview.invalid',
    'DTSTAMP:' + timestamp(new Date()),
    'DTSTART:' + timestamp(start),
  ];
  if (Number.isInteger(minutes) && minutes > 0) lines.push('DURATION:PT' + minutes + 'M');
  lines.push(
    'SUMMARY:' + escapeText(ticket.film + ' (CineView demo)'),
    'LOCATION:' + escapeText(ticket.theatre + ' · ' + ticket.room),
    'DESCRIPTION:' + escapeText('Demo only. No cinema admission. Seats ' + ticket.seats.join(', ')),
    'CLASS:PRIVATE',
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  );
  return lines.map(fold).join('\r\n');
}
