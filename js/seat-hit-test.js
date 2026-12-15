import { Box3, Mesh, Vector3 } from 'three';
import { seats } from './seats.js';

// Conservative bounds in world coordinates cover every GLB, including
// armrests, headrest lights and bases. These are rejection tests only.
const bounds = seats.map(
  ({ x, y, z }) =>
    new Box3(new Vector3(x - 0.4, y - 0.01, z - 0.46), new Vector3(x + 0.4, y + 1.21, z + 0.42)),
);

export function createSeatHitTest(targets) {
  const part = new Mesh();
  const intersections = [];
  return (raycaster) => {
    let closest = Infinity;
    let seat = null;
    for (let i = 0; i < seats.length; i++) {
      if (!raycaster.ray.intersectsBox(bounds[i])) continue;
      for (const mesh of targets) {
        if (!mesh.visible) continue;
        const slot = mesh.userData.slots?.[i] ?? i;
        if (slot < 0 || slot >= mesh.count) continue;
        mesh.getMatrixAt(slot, part.matrixWorld);
        part.matrixWorld.premultiply(mesh.matrixWorld);
        part.material = mesh.material;
        part.geometry = mesh.geometry;
        intersections.length = 0;
        part.raycast(raycaster, intersections);
        for (const hit of intersections) {
          if (hit.distance < closest) {
            closest = hit.distance;
            seat = seats[i];
          }
        }
      }
    }
    return seat;
  };
}
