import { shadeChair } from './house-details.js';
import * as T from 'three';
import { seats } from './seats.js';

// Instance slots change as the camera moves. Keep booking IDs independent
// of the GPU layout, including on the raycaster's return path.
export function createSeatBatches(scene, models, materials) {
  const chairs = seats.map(({ x, y, z }) => ({
    bounds: new T.Sphere(new T.Vector3(x, y + 0.59, z), 0.86),
    matrix: new T.Matrix4().makeTranslation(x, y, z),
    fabric: new T.Color(),
    shell: new T.Color(),
  }));
  const levels = models.map((model) => {
    const indices = [];
    const slots = new Int16Array(seats.length).fill(-1);
    const meshes = [];
    model.scene.traverse((part) => {
      if (!part.isMesh) return;
      shadeChair(part);
      const mesh = new T.InstancedMesh(part.geometry, materials[part.name], chairs.length);
      mesh.name = part.name;
      mesh.userData.slots = slots;
      mesh.castShadow = ['Fabric', 'Shell'].includes(part.name);
      mesh.receiveShadow = true;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      // Raycasting checks this volume even when frustumCulled is false.
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 2), 14);
      mesh.frustumCulled = false;
      mesh.count = 0;
      meshes.push(mesh);
      scene.add(mesh);
    });
    return { indices, meshes, slots, next: [] };
  });

  let dirty = true,
    previousQuality,
    previousHeight;
  const frustum = new T.Frustum();
  const projection = new T.Matrix4(),
    previous = new T.Matrix4();
  function setColor(index, value) {
    const chair = chairs[index];
    if (chair.fabric.getHex() === value) return;
    chair.fabric.setHex(value);
    chair.shell.copy(chair.fabric).multiplyScalar(0.29).addScalar(0.009);
    dirty = true;
  }

  function update(camera, quality, height, shadowPass) {
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (
      !dirty &&
      !shadowPass &&
      previousHeight === height &&
      previousQuality === quality &&
      previous.equals(projection)
    )
      return;
    previous.copy(projection);
    previousHeight = height;
    previousQuality = quality;
    frustum.setFromProjectionMatrix(projection);
    const high = quality === 'Ultra' || quality === 'High';
    const scale = height * camera.projectionMatrix.elements[5] * 0.38;
    const view = camera.matrixWorldInverse.elements;
    for (const level of levels) level.next.length = 0;
    for (let i = 0; i < chairs.length; i++) {
      const { bounds } = chairs[i];
      // Static shadow maps must include off-camera occluders.
      if (!shadowPass && !frustum.intersectsSphere(bounds)) continue;
      const { x, y, z } = bounds.center;
      const depth = -(view[2] * x + view[6] * y + view[10] * z + view[14]);
      const pixels = scale / Math.max(0.01, depth);
      const level = pixels < (high ? 27 : 40) ? 2 : high && pixels >= 72 ? 0 : 1;
      levels[level].next.push(i);
    }
    for (const { indices, meshes, slots, next } of levels) {
      const moved = indices.length !== next.length || next.some((id, i) => indices[i] !== id);
      if (!dirty && !moved) continue;
      if (moved) {
        indices.length = 0;
        indices.push(...next);
        slots.fill(-1);
        for (let i = 0; i < indices.length; i++) slots[indices[i]] = i;
      }
      for (const mesh of meshes) {
        mesh.count = indices.length;
        mesh.visible = mesh.count > 0;
        if (!mesh.visible) continue;
        for (let i = 0; i < mesh.count; i++) {
          const chair = chairs[indices[i]];
          if (moved) mesh.setMatrixAt(i, chair.matrix);
          if (mesh.name === 'Fabric') mesh.setColorAt(i, chair.fabric);
          if (mesh.name === 'Shell') mesh.setColorAt(i, chair.shell);
        }
        if (moved) mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
    dirty = shadowPass;
  }
  // Phones initially share the standard model with the close-up tier.
  // When High or Ultra is requested, swap only the close-up geometry.
  function replaceDetail(model) {
    const shapes = new Map();
    model.scene.traverse((part) => {
      if (part.isMesh) {
        shadeChair(part);
        shapes.set(part.name, part.geometry);
      }
    });
    for (const mesh of levels[0].meshes) {
      mesh.geometry = shapes.get(mesh.name) ?? mesh.geometry;
    }
    dirty = true;
  }
  return { update, setColor, replaceDetail, batches: levels.flatMap((level) => level.meshes) };
}
