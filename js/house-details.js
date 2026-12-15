import * as T from 'three';
import { seats } from './seats.js';

// The plate is two adjoining pieces. Reuse twelve row letters and fourteen
// numbers instead of keeping 168 labels and transparent padding on the GPU.
export function numberPlates() {
  const atlas = document.createElement('canvas');
  const width = 48,
    height = 64;
  atlas.width = 8 * width;
  atlas.height = 4 * height;
  const pen = atlas.getContext('2d');
  pen.font = 'bold 33px sans-serif';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const plate = (x, y, w, h, radius) =>
    pen.roundRect ? pen.roundRect(x, y, w, h, radius) : pen.rect(x, y, w, h);
  for (let index = 0; index < 26; index++) {
    const letter = index < 12;
    pen.save();
    pen.translate((index % 8) * width, Math.floor(index / 8) * height);
    pen.beginPath();
    pen.rect(0, 0, width, height);
    pen.clip();
    pen.fillStyle = '#b39c78';
    pen.beginPath();
    plate(letter ? 3 : -45, 7, 90, 50, 8);
    pen.fill();
    pen.fillStyle = '#201e1c';
    pen.beginPath();
    plate(letter ? 5 : -43, 9, 86, 46, 6);
    pen.fill();
    pen.fillStyle = '#fff2d5';
    pen.fillText(letter ? String.fromCharCode(65 + index) : String(index - 11), letter ? 30 : 19, 33, 36);
    pen.restore();
  }
  const position = [],
    uv = [],
    faces = [];
  const c = Math.cos(0.164),
    s = Math.sin(0.164);
  for (const { x, y, z, row, col } of seats) {
    for (const half of [0, 1]) {
      const idx = half === 0 ? row : col + 12;
      const base = position.length / 3;
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const dy = (0.5 - v) * 0.112;
        position.push(x + (half + u - 1) * 0.082, y + 0.995 + c * dy, z + 0.353 + s * dy);
        uv.push(
          ((idx % 8) * width + 1 + u * (width - 2)) / atlas.width,
          1 - (Math.floor(idx / 8) * height + v * height) / atlas.height,
        );
      }
      faces.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }
  }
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

// Materials with the same BRDF can share a draw. Bake their linear tint
// and soft edge falloff once, preserving the colour of each finish.
export function tintPanel(geometry, color, ceiling) {
  const { position, normal } = geometry.attributes;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const x = Math.abs(position.getX(i));
    const z = position.getZ(i);
    const edge = Math.min(1, x / 8.4);
    const wash = ceiling ? 0.72 + 0.65 * edge : 0.89 + 0.12 * normal.getY(i);
    const bounce = Math.max(0, (-z - 3) / 10);
    colors[i * 3] = color.r * (wash + 0.26 * bounce);
    colors[i * 3 + 1] = color.g * (wash + 0.27 * bounce);
    colors[i * 3 + 2] = color.b * (wash + 0.37 * bounce);
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
}
