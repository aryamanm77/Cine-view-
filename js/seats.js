import { tiers } from './data.js';

export const room = {
  width: 16.8,
  front: -13.15,
  rear: 13.6,
  ceiling: 8.55,
  first: -6.12,
  pitch: 1.45,
  rise: 0.287,
  base: 0.16,
  screenZ: -12.65,
  screenY: 3.91,
  screenWidth: 15.2,
  screenHeight: 15.2 / 2.39,
};

export const seatRows = Array.from({ length: 12 }, (_, row) => {
  const letter = String.fromCharCode(65 + row);
  const tier = Object.keys(tiers)[Math.floor(row / 4)];
  return Array.from({ length: 14 }, (_, col) => {
    const seatX = (col - 6.5) * 0.755 + (col < 4 ? -1.02 : col > 9 ? 1.02 : 0);
    return {
      id: `${letter}${col + 1}`,
      row,
      col,
      letter,
      tier,
      price: tiers[tier].price,
      x: seatX,
      y: room.base + row * room.rise,
      z: room.first + row * room.pitch + Math.abs(seatX) * -0.024,
    };
  });
});
export const seats = seatRows.flat();
export const seatById = new Map(seats.map((seat) => [seat.id, seat]));
export const aisles = [-3.53, 3.53];

// The camera and comparison readout use the same eye point in metres.
export function seatEye(seat) {
  return { x: seat.x, y: seat.y + 1.193, z: seat.z - 0.074 };
}

export function sightline(seat) {
  const eye = seatEye(seat);
  const depth = eye.z - (room.screenZ + 0.012);
  const half = room.screenWidth / 2;
  return {
    distance: Math.hypot(eye.x, eye.y - room.screenY, depth),
    angle: ((Math.atan2(half - eye.x, depth) + Math.atan2(half + eye.x, depth)) * 180) / Math.PI,
  };
}
