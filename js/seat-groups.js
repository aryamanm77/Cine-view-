import { seatRows, sightline, aisles } from './seats.js';

// Windows slide inside physical banks. Consecutive seat IDs alone are
// insufficient because a row contains two aisles.
export function adjacentSeats(status, chosen, count, tier = '') {
  if (!Number.isInteger(count) || count < 2 || count > 6) return [];
  const results = [];
  for (const row of seatRows) {
    if (tier && tier !== row[0].tier) continue;
    const run = [];
    for (const seat of row) {
      if (chosen.has(seat.id) || status.get(seat.id) !== 'available') {
        run.length = 0;
        continue;
      }
      const previous = run.at(-1);
      if (previous && aisles.some((x) => previous.x < x && x < seat.x)) run.length = 0;
      run.push(seat);
      if (run.length < count) continue;
      const centre = (run[0].x + seat.x) / 2;
      // Prefer centred groups with a moderate horizontal screen span.
      // All other valid groups stay reachable through previous / next.
      const angle = sightline({ ...seat, x: centre }).angle;
      const score = Math.abs(centre) + Math.abs(angle - 43) / 9;
      results.push({ seats: run.slice(), score });
      run.shift();
    }
  }
  return results.sort((a, b) => a.score - b.score).map((result) => result.seats);
}
