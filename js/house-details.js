import * as T from 'three';
import { seats } from './seats.js';

// A single atlas and one draw for the number plates across all twelve rows.
// Align the plates to the rear shell's rake in generate-seat.mjs.
export function numberPlates() {
  const atlas = document.createElement('canvas');
  atlas.width = atlas.height = 1024;
  const pen = atlas.getContext('2d');
  const plate = (...args) => (pen.roundRect ? pen.roundRect(...args) : pen.rect(...args.slice(0, 4)));
  pen.font = 'bold 33px sans-serif';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const position = [],
    uv = [],
    faces = [];
  const tilt = 0.164;
  const c = Math.cos(tilt),
    s = Math.sin(tilt);
  seats.forEach(({ x, y, z, id, row, col }, i) => {
    const left = col * 72,
      top = row * 80;
    pen.fillStyle = '#a28e74';
    pen.beginPath();
    plate(left + 2, top + 15, 68, 48, 8);
    pen.fill();
    pen.fillStyle = '#252321';
    pen.beginPath();
    plate(left + 4, top + 17, 64, 44, 6);
    pen.fill();
    pen.fillStyle = '#fff2d5';
    pen.fillText(id, left + 36, top + 40, 56);
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const dy = (0.5 - v) * 0.139;
      position.push(x + (u - 0.5) * 0.146, y + 0.995 + c * dy, z + 0.353 + s * dy);
      uv.push((left + u * 72) / 1024, 1 - (top + v * 80) / 1024);
    }
    const base = i * 4;
    faces.push(base, base + 2, base + 1, base, base + 3, base + 2);
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  const map = new T.CanvasTexture(atlas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 2;
  return new T.Mesh(geometry, new T.MeshBasicMaterial({ map, alphaTest: 0.48, color: 0xb6ab9e }));
}

// Bake crevice shading into shared vertices, so the under-seat shade and
// seam darkening don't require a fullscreen occlusion pass on phones.
export function shadeChair(part) {
  const geo = part.geometry;
  if (geo.hasAttribute('color') || !['Fabric', 'Shell'].includes(part.name)) return;
  const { position, normal } = geo.attributes;
  const values = new Uint8Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i),
      x = Math.abs(position.getX(i)),
      z = position.getZ(i);
    const seam = Math.exp(-(((y - 0.52) / 0.09) ** 2)) * Math.max(0, Math.min(1, (z + 0.03) * 6));
    const edge = Math.max(0, Math.min(1, (x - 0.19) * 10));
    const ao =
      (0.72 + 0.28 * Math.min(1, y / 0.96)) *
      (1 - 0.36 * seam) *
      (1 - 0.14 * edge) *
      (0.89 + 0.11 * normal.getY(i));
    values.fill(Math.round(255 * ao), i * 3, i * 3 + 3);
  }
  geo.setAttribute('color', new T.Uint8BufferAttribute(values, 3, true));
}
