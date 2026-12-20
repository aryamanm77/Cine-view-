// All CineView showtimes use Indian Standard Time (no daylight saving).
const ist = 330 * 60_000;
const day = 86_400_000;

export function countdownTarget(now, releaseDate, times) {
  const premiere = Date.parse(releaseDate + 'T00:00:00+05:30');
  if (premiere > now) return { at: premiere, demo: false };
  // After release, count to an actual slot in the demo programme. Never
  // invent a new release date or replay a fixed value from a recording.
  const midnight = Math.floor((now + ist) / day) * day - ist;
  const starts = times.map((time) => {
    const [h, m] = time.split(':').map(Number);
    const at = midnight + (h * 60 + m) * 60_000;
    return at <= now ? at + day : at;
  });
  return { at: Math.min(...starts), demo: true };
}

export function clockParts(now, at) {
  if (now >= at) return [0, 0, 0, 0, 0];
  const start = new Date(now + ist);
  const finish = new Date(at + ist);
  let months =
    (finish.getUTCFullYear() - start.getUTCFullYear()) * 12 + finish.getUTCMonth() - start.getUTCMonth();
  // Clamp month-end dates, e.g. 31 January to 28 February.
  const advance = (n) => {
    const month = start.getUTCMonth() + n;
    const last = new Date(Date.UTC(start.getUTCFullYear(), month + 1, 0)).getUTCDate();
    const copy = new Date(start);
    copy.setUTCMonth(month, Math.min(start.getUTCDate(), last));
    return copy.valueOf();
  };
  if (months && advance(months) > finish) months--;
  const s = Math.floor((finish - advance(months)) / 1000);
  return [months, Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}
