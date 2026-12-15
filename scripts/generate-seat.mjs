import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { writeFile } from 'node:fs/promises';

// GLTFExporter uses FileReader in browsers. Node's Blob handles the same read
// for this offline generator, which exports a geometry-only GLB.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const distant = process.argv.includes('--distant');
const lightModel = distant || process.argv.includes('--light');
const parts = new Map();
function add(name, geometry, x, y, z, rotation = 0) {
  if (distant && (name === 'Piping' || name === 'Cup' || geometry.type === 'TorusGeometry')) return;
  const items = parts.get(name) ?? [];
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.rotateX(rotation);
  flat.translate(x, y, z);
  items.push(flat);
  parts.set(name, items);
}
const box = (w, h, d, bevel, subdivisions = 2) =>
  distant && subdivisions !== 3 && h < 0.6
    ? new T.BoxGeometry(w, h, d)
    : new RoundedBoxGeometry(
        w,
        h,
        d,
        distant ? 1 : lightModel ? Math.max(1, subdivisions - 1) : subdivisions,
        bevel,
      );
const post = (top, base, height) => new T.CylinderGeometry(top, base, height, lightModel ? 8 : 14);

function shapedBack() {
  const geometry = mergeVertices(box(0.608, 0.692, 0.162, 0.076, 3));
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const waist = 1 - 0.105 * Math.exp(-((y + 0.08) ** 2) / 0.017);
    const shoulder = 1 - 0.1 * Math.max(0, y / 0.35) ** 2;
    const wrap = -0.062 * (Math.abs(x) / 0.304) ** 2;
    const lumbar = -0.033 * Math.exp(-((y + 0.13) ** 2) / 0.022) * (z < 0 ? 1 : 0.2);
    positions.setXYZ(i, x * waist * shoulder, y, z + wrap + lumbar);
  }
  geometry.computeVertexNormals();
  return geometry;
}

add('Fabric', shapedBack(), 0, 0.804, 0.212, 0.164);
add('Fabric', box(0.594, 0.148, 0.586, 0.069, 3), 0, 0.469, -0.122, -0.069);
add('Fabric', box(0.491, 0.137, 0.082, 0.038, 3), 0, 1.051, 0.192, 0.164);
add('Piping', box(0.537, 0.02, 0.021, 0.009), 0, 0.464, -0.414, -0.055);
add('Piping', box(0.42, 0.016, 0.016, 0.007), 0, 1.103, 0.216, 0.164);
add('Shell', box(0.607, 0.679, 0.094, 0.044, 2), 0, 0.797, 0.269, 0.164);
add('Shell', box(0.571, 0.075, 0.53, 0.034), 0, 0.391, -0.11, -0.065);
add('Metal', box(0.422, 0.052, 0.31, 0.02), 0, 0.043, 0.035);
add('Metal', post(0.085, 0.13, 0.352), 0, 0.22, 0.068);
add('Metal', box(0.535, 0.052, 0.075, 0.012), 0, 0.313, 0.075);
for (const side of [-1, 1]) {
  const x = side * 0.329;
  add('Shell', box(0.073, 0.299, 0.39, 0.034), x, 0.428, 0.056, 0.035);
  add('Shell', box(0.112, 0.072, 0.518, 0.031, 2), x, 0.608, -0.105, -0.03);
  add('Fabric', box(0.092, 0.035, 0.281, 0.017, 2), x, 0.647, -0.017, -0.03);
  const lip = new T.TorusGeometry(0.036, 0.006, lightModel ? 4 : 6, lightModel ? 12 : 16);
  lip.rotateX(-Math.PI / 2);
  add('Metal', lip, x, 0.646, -0.296);
  add('Cup', post(0.033, 0.03, 0.011), x, 0.643, -0.296);
}

const scene = new T.Scene();
for (const [name, geometries] of parts) {
  const material = new T.MeshStandardMaterial({ name });
  const mesh = new T.Mesh(mergeVertices(mergeGeometries(geometries)), material);
  // Keep positions and indices exact for picking. Normalised 16-bit surface
  // attributes are supported natively by GLTFLoader and WebGL 2.
  const geo = mesh.geometry;
  const { normal, uv } = geo.attributes;
  const packedNormals = new T.Int16BufferAttribute(new Int16Array(normal.count * 3), 3, true);
  const packedUV = new T.Uint16BufferAttribute(new Uint16Array(uv.count * 2), 2, true);
  for (let i = 0; i < normal.count; i++) {
    packedNormals.setXYZ(i, normal.getX(i), normal.getY(i), normal.getZ(i));
    packedUV.setXY(i, T.MathUtils.clamp(uv.getX(i), 0, 1), T.MathUtils.clamp(uv.getY(i), 0, 1));
  }
  geo.setAttribute('normal', packedNormals);
  geo.setAttribute('uv', packedUV);
  mesh.name = name;
  scene.add(mesh);
}
const buffer = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: true });
await writeFile(
  new URL(
    `../assets/models/cinema-seat${distant ? '-distant' : lightModel ? '-light' : ''}.glb`,
    import.meta.url,
  ),
  new Uint8Array(buffer),
);
