import distantSeatModel from '../assets/models/cinema-seat-distant.glb?url';
import { createSeatBatches } from './seat-batches.js';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { numberPlates, tintPanel } from './house-details.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import seatModel from '../assets/models/cinema-seat.glb?url';
import lightSeatModel from '../assets/models/cinema-seat-light.glb?url';
import { filmArtwork, tiers } from './data.js';
import { aisles, room, seatRows, seats } from './seats.js';

const textureUrls = import.meta.glob('../assets/textures/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export async function buildAuditorium(scene, film, progress, invalidate, deferDetail = false) {
  let closed = false;
  const loader = new T.TextureLoader();
  const gltfLoader = new GLTFLoader();
  const textureKeys = [
    'carpet-albedo',
    'carpet-normal',
    'carpet-roughness',
    'carpet-ao',
    'fabric-albedo',
    'fabric-normal',
    'fabric-roughness',
  ];
  let loaded = 0;
  const models = deferDetail
    ? [lightSeatModel, distantSeatModel]
    : [lightSeatModel, distantSeatModel, seatModel];
  const tick = () => progress(++loaded, textureKeys.length + models.length);
  const tasks = [
    ...textureKeys.map(async (key) => {
      const texture = await loader.loadAsync(textureUrls[`../assets/textures/${key}.webp`]);
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      if (key.endsWith('albedo')) texture.colorSpace = T.SRGBColorSpace;
      // Fine roughness and AO detail is already band-limited by mipmaps.
      texture.anisotropy = key.endsWith('albedo') ? 4 : 1;
      tick();
      return texture;
    }),
    ...models.map((url) => gltfLoader.loadAsync(url).finally(tick)),
  ];
  const sources = await Promise.allSettled(tasks);
  const textures = Object.fromEntries(textureKeys.map((key, i) => [key, sources[i].value ?? null]));
  const [light, distant, detail] = sources.slice(textureKeys.length).map((source) => source.value);
  const model = detail ?? light ?? distant ?? (deferDetail ? await gltfLoader.loadAsync(seatModel) : null);
  if (!model) throw new Error('The cinema seat model could not be loaded.');
  const pbr = (color, extras = {}) => new T.MeshStandardMaterial({ color, roughness: 0.84, ...extras });
  const carpet = pbr(0x776263, {
    map: textures['carpet-albedo'],
    normalMap: textures['carpet-normal'],
    normalScale: new T.Vector2(0.23, 0.23),
    roughnessMap: textures['carpet-roughness'],
    aoMap: textures['carpet-ao'],
    aoMapIntensity: 0.8,
    roughness: 0.98,
  });
  const fabric = new T.MeshPhysicalMaterial({
    color: 0xffffff,
    sheen: 0,
    sheenRoughness: 0.83,
    sheenColor: 0xb08c81,
    vertexColors: true,
    map: textures['fabric-albedo'],
    normalMap: textures['fabric-normal'],
    roughnessMap: textures['fabric-roughness'],
    normalScale: new T.Vector2(0.27, 0.27),
    roughness: 0.95,
  });
  const acoustic = pbr(0x493632, {
    map: textures['fabric-albedo'],
    normalMap: textures['fabric-normal'],
    normalScale: new T.Vector2(0.18, 0.18),
  });
  const charcoal = pbr(0x1e1b1b);
  const soundCloth = pbr(0x100f11, {
    normalMap: textures['fabric-normal'],
    normalScale: new T.Vector2(0.42, 0.42),
  });
  const timber = pbr(0x4b342b, { roughness: 0.74 });
  const timberEdge = pbr(0x211716);
  const skirting = pbr(0x30292a, { metalness: 0.15 });
  const ceilingMaterial = pbr(0x35302d);
  const doorMaterial = pbr(0x362323);
  const metal = pbr(0x47413d, { metalness: 0.59, roughness: 0.43 });
  const stepLight = new T.MeshBasicMaterial({
    color: new T.Color().setRGB(2.35, 1.12, 0.35),
    toneMapped: true,
  });
  const practical = new T.MeshBasicMaterial({
    color: new T.Color().setRGB(2.4, 1.48, 0.72),
    toneMapped: true,
  });
  const lowLight = new T.MeshBasicMaterial({
    color: new T.Color().setRGB(0.48, 0.25, 0.095),
    toneMapped: true,
  });
  const frame = pbr(0x141214);
  const glowMap = canvasTexture(96, 160, (ctx) => {
    ctx.translate(48, 80);
    ctx.scale(1, 1.66);
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 47);
    light.addColorStop(0, 'rgba(255,177,91,.65)');
    light.addColorStop(0.28, 'rgba(255,160,87,.44)');
    light.addColorStop(0.72, 'rgba(255,167,108,.12)');
    light.addColorStop(1, 'rgba(255,146,77,0)');
    ctx.fillStyle = light;
    ctx.fillRect(-48, -49, 96, 98);
  });
  const practicalGlow = new T.MeshBasicMaterial({
    map: glowMap,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    color: 0xffce98,
  });
  const glowGeometry = new T.PlaneGeometry(2.05, 4.32);

  // Opaque architectural finishes share one physically based shader.
  const solids = new Set([charcoal, timberEdge, frame, doorMaterial, ceilingMaterial]);
  const finish = pbr(0xffffff, { vertexColors: true });
  const glowPanels = [];
  const groups = new Map();
  const roof = new T.Group();
  const sconces = [];
  scene.add(roof);
  function box(material, w, h, d, x, y, z, { angle = 0, ceiling = false, tiled = false } = {}) {
    let geometry = new T.BoxGeometry(w, h, d);
    if (material === carpet) {
      // All carpet volumes sit on the foundation. Their undersides are
      // invisible from every permitted camera and cast no shadows.
      const indices = geometry.index.array;
      geometry.setIndex([...indices.slice(0, 18), ...indices.slice(24)]);
      geometry.clearGroups();
    }
    if (tiled) {
      const uv = geometry.getAttribute('uv');
      const normals = geometry.getAttribute('normal');
      for (let i = 0; i < uv.count; i++) {
        const faceX = Math.abs(normals.getX(i)) > 0.5;
        const faceY = Math.abs(normals.getY(i)) > 0.5;
        uv.setXY(i, (uv.getX(i) * (faceX ? d : w)) / 0.64, (uv.getY(i) * (faceY ? d : h)) / 0.64);
      }
    }
    geometry.rotateY(angle);
    geometry.translate(x, y, z);
    if (solids.has(material)) {
      tintPanel(geometry, material.color, ceiling);
      material = finish;
    }
    const key = `${material.id}:${ceiling}`;
    if (!groups.has(key)) groups.set(key, { material, ceiling, geometries: [] });
    groups.get(key).geometries.push(geometry);
  }
  const shellW = room.width;
  const side = shellW / 2;
  const middle = (room.rear + room.front) / 2;
  const depth = room.rear - room.front;
  box(carpet, shellW, 0.24, depth, 0, -0.12, middle, { tiled: true });
  box(charcoal, shellW, room.ceiling, 0.22, 0, room.ceiling / 2, room.front - 0.13);
  box(charcoal, shellW, room.ceiling, 0.22, 0, room.ceiling / 2, room.rear + 0.11);
  for (const sign of [-1, 1]) {
    box(charcoal, 0.25, room.ceiling, depth, sign * (side + 0.13), room.ceiling / 2, middle);
    box(skirting, 0.06, 0.15, depth, sign * (side - 0.025), 0.075, middle);
  }

  // Shared radial falloff simulates the stair light spill without 48 point lights.
  const spillMaterial = practicalGlow.clone();
  const spill = new T.InstancedMesh(
    new T.PlaneGeometry(1.34, 0.52).rotateX(-Math.PI / 2),
    spillMaterial,
    seatRows.length * aisles.length * 2,
  );
  const stepMatrix = new T.Matrix4();
  let stepIndex = 0;
  scene.add(spill);
  const blocks = [
    [-5.75, 4.05],
    [0, 5.63],
    [5.75, 4.05],
  ];
  seatRows.forEach((seatsInRow, index) => {
    const y = seatsInRow[0].y;
    const center = room.first + room.pitch * index + 0.19;
    for (const [x, width] of blocks) {
      box(carpet, width, y, room.pitch, x, y / 2, center, { tiled: true });
      box(skirting, width, 0.041, 0.024, x, y - 0.026, center - room.pitch / 2 + 0.006);
    }
    for (const x of aisles) {
      const rise = index === 0 ? room.base : room.rise;
      for (let half = 0; half < 2; half++) {
        const height = y - rise * 0.5 * (1 - half);
        const stepZ = center + ((half ? 1 : -1) * room.pitch) / 4;
        box(carpet, 1.42, height, room.pitch / 2, x, height / 2, stepZ, { tiled: true });
        box(skirting, 1.42, 0.045, 0.036, x, height - 0.019, stepZ - room.pitch / 4);
        spill.setMatrixAt(
          stepIndex++,
          stepMatrix.makeTranslation(x, height + 0.004, stepZ - room.pitch / 4 + 0.16),
        );
        box(stepLight, 0.46, 0.014, 0.021, x, height - 0.016, stepZ - room.pitch / 4 - 0.022);
        box(stepLight, 0.46, 0.004, 0.027, x, height + 0.001, stepZ - room.pitch / 4 + 0.017);
        box(lowLight, 1.16, 0.004, 0.014, x, height + 0.001, stepZ - room.pitch / 4 + 0.046);
        box(lowLight, 1.05, 0.008, 0.016, x, height - 0.039, stepZ - room.pitch / 4 - 0.022);
      }
    }
    // Narrow service strips join the raked floor to the side walls.
    for (const sign of [-1, 1]) box(carpet, 0.64, y, room.pitch, sign * 8.06, y / 2, center, { tiled: true });
  });
  const rearY = seatRows.at(-1)[0].y;
  const rearStart = room.first + room.pitch * 11.5 + 0.19;
  box(carpet, shellW, rearY, room.rear - rearStart, 0, rearY / 2, (room.rear + rearStart) / 2, {
    tiled: true,
  });

  // Screen baffle, acoustic curtains and low stage.
  box(frame, room.screenWidth + 0.26, room.screenHeight + 0.26, 0.21, 0, room.screenY, room.screenZ - 0.11);
  box(charcoal, room.screenWidth + 0.5, 0.29, 1.28, 0, 0.145, room.screenZ + 0.64);
  box(timberEdge, shellW, 0.096, 0.08, 0, 0.07, room.screenZ + 1.12);
  box(lowLight, room.screenWidth - 0.28, 0.014, 0.012, 0, 0.21, room.screenZ + 1.286);
  for (const sign of [-1, 1]) {
    for (let fold = 0; fold < 7; fold++) {
      const x = sign * (room.screenWidth / 2 + 0.2 + fold * 0.078);
      box(
        fold % 3 === 0 ? acoustic : soundCloth,
        0.11,
        6.43,
        0.11,
        x,
        3.37,
        room.screenZ - 0.13 + Math.sin(fold * 1.75) * 0.075,
      );
    }
    // Rows of padded absorbers, narrow dark timber reveals, and sconce recesses.
    for (let column = 0; column < 13; column++) {
      const z = -10.9 + column * 1.86;
      const lower = Math.max(0.38, (z - room.first) * 0.171 + 0.55);
      const height = 7.03 - lower;
      box(timberEdge, 0.135, height, 1.81, sign * (side - 0.079), lower + height / 2, z);
      box(acoustic, 0.155, height - 0.13, 1.63, sign * (side - 0.142), lower + height / 2, z, {
        tiled: true,
      });
      box(timber, 0.19, height, 0.089, sign * (side - 0.191), lower + height / 2, z - 0.85);
      box(timber, 0.185, 0.105, 1.75, sign * (side - 0.18), lower + 0.015, z);
      box(lowLight, 0.016, 0.013, 1.55, sign * (side - 0.284), lower + 0.082, z);
      // Break up broad wall panels with fabric-wrapped ribs and a recessed
      // amber cove. Keep light sources clear of speaker and exit apertures.
      box(timberEdge, 0.18, 0.1, 1.85, sign * (side - 0.18), 7.16, z);
      box(lowLight, 0.012, 0.024, 1.82, sign * (side - 0.275), 7.13, z);
      if (column % 3 === 0) {
        for (const offset of [-0.48, -0.24, 0, 0.24, 0.48])
          box(timber, 0.058, height - 0.26, 0.033, sign * (side - 0.235), lower + height / 2, z + offset);
      }
      if (column % 3 === 1) {
        const base = Math.max(2.06, lower + 1.4);
        box(frame, 0.28, 0.73, 0.27, sign * (side - 0.25), base, z);
        box(practical, 0.1, 0.49, 0.068, sign * (side - 0.405), base, z);
        // Additive light pools don't depend on transparent-object sorting.
        glowPanels.push(
          glowGeometry
            .clone()
            .rotateY((-sign * Math.PI) / 2)
            .translate(sign * (side - 0.232), base, z),
        );
        const wallGlow = new T.PointLight(0xffb376, 9, 4.2, 2);
        wallGlow.position.set(sign * (side - 0.54), base + 0.02, z);
        sconces.push(wallGlow);
        scene.add(wallGlow);
      }
      if (column % 3 === 2) {
        box(frame, 0.37, 0.54, 0.38, sign * (side - 0.29), 5.75, z, { angle: sign * 0.19 });
        box(soundCloth, 0.052, 0.48, 0.32, sign * (side - 0.485), 5.75, z, { angle: sign * 0.19 });
        box(metal, 0.06, 0.029, 0.075, sign * (side - 0.494), 5.55, z + 0.09);
      }
    }
    // Put the front exits on the side walls beside the wider screen.
    const exitX = sign * 8.13;
    const exitZ = room.front + 1.25;
    box(doorMaterial, 0.11, 2.19, 1.1, exitX, 1.11, exitZ);
    box(timber, 0.13, 0.085, 1.22, exitX, 2.25, exitZ);
    for (const offset of [-0.57, 0.57]) box(timber, 0.13, 2.21, 0.07, exitX, 1.13, exitZ + offset);
    box(metal, 0.065, 0.033, 0.72, exitX - sign * 0.09, 1.02, exitZ);
  }
  const exitMap = canvasTexture(256, 88, (ctx) => {
    ctx.fillStyle = '#10462d';
    ctx.fillRect(0, 0, 256, 88);
    ctx.strokeStyle = '#a5dfae';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, 246, 78);
    ctx.fillStyle = '#edfff0';
    ctx.font = 'bold 52px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', 128, 46);
  });
  const exitSign = new T.MeshBasicMaterial({ map: exitMap, color: 0xb5ecb8 });
  for (const sign of [-1, 1])
    box(exitSign, 0.69, 0.235, 0.04, sign * 8.05, 2.53, room.front + 1.25, {
      angle: (-sign * Math.PI) / 2,
    });
  for (const x of [-5.75, 5.75]) {
    box(doorMaterial, 1.23, 2.19, 0.1, x, rearY + 1.1, room.rear - 0.1);
    box(exitSign, 0.69, 0.235, 0.04, x, rearY + 2.46, room.rear - 0.18);
  }

  box(ceilingMaterial, shellW, 0.19, depth, 0, room.ceiling, middle, { ceiling: true });
  for (let row = 0; row < 8; row++) {
    const z = -10.7 + row * 3.17;
    box(timberEdge, shellW, 0.12, 0.17, 0, room.ceiling - 0.14, z, { ceiling: true });
    for (let col = -3; col <= 3; col++) {
      const x = col * 2.32;
      box(charcoal, 2.18, 0.07, 2.82, x, room.ceiling - 0.13, z + 1.57, { ceiling: true });
      if (col === -3 || col === 3 || (col === 0 && row % 2 === 0)) {
        box(skirting, 0.26, 0.085, 0.26, x, room.ceiling - 0.19, z + 0.59, { ceiling: true });
        box(practical, 0.125, 0.018, 0.125, x, room.ceiling - 0.239, z + 0.59, { ceiling: true });
        glowPanels.push(
          new T.PlaneGeometry(0.68, 0.68).rotateX(Math.PI / 2).translate(x, room.ceiling - 0.251, z + 0.59),
        );
      }
    }
  }
  for (const sign of [-1, 1]) {
    box(timberEdge, 0.47, 0.28, depth, sign * 8.04, 7.85, middle, { ceiling: true });
    box(practical, 0.039, 0.027, depth - 0.39, sign * 7.81, 7.735, middle, { ceiling: true });
  }

  glowGeometry.dispose();
  scene.add(new T.Mesh(mergeGeometries(glowPanels), practicalGlow));
  for (const panel of glowPanels) panel.dispose();
  for (const { material, ceiling, geometries } of groups.values()) {
    const mesh = new T.Mesh(mergeGeometries(geometries), material);
    geometries.forEach((geometry) => geometry.dispose());
    mesh.receiveShadow = material !== stepLight && material !== practical;
    mesh.matrixAutoUpdate = false;
    (ceiling ? roof : scene).add(mesh);
  }

  const screenImage = canvasTexture(1200, 500, (pen) => {
    const field = pen.createRadialGradient(600, 225, 30, 600, 250, 630);
    field.addColorStop(0, '#483326');
    field.addColorStop(0.56, '#2a201e');
    field.addColorStop(1, '#100f15');
    pen.fillStyle = field;
    pen.fillRect(0, 0, 1200, 500);
    pen.textAlign = 'center';
    pen.fillStyle = '#f4d59a';
    pen.font = '700 26px sans-serif';
    pen.fillText('CINEVIEW', 600, 133);
    pen.fillStyle = '#fff1d1';
    pen.font = '700 90px Georgia';
    pen.fillText(film.title, 600, 275, 1050);
    if (film.subtitle) {
      pen.font = '34px sans-serif';
      pen.fillText(film.subtitle, 600, 342);
    }
  });
  const screenMaterial = new T.MeshBasicMaterial({ map: screenImage, toneMapped: false });
  const screen = new T.Mesh(new T.PlaneGeometry(room.screenWidth, room.screenHeight), screenMaterial);
  screen.position.set(0, room.screenY, room.screenZ + 0.012);
  scene.add(screen);
  const poster = filmArtwork(film, true);
  if (poster) {
    loader.load(
      poster,
      (texture) => {
        if (closed) return texture.dispose();
        texture.colorSpace = T.SRGBColorSpace;
        const aspect = texture.image.width / texture.image.height;
        const screenAspect = room.screenWidth / room.screenHeight;
        texture.repeat.x = Math.min(1, screenAspect / aspect);
        texture.offset.x = (1 - texture.repeat.x) / 2;
        texture.repeat.y = Math.min(1, aspect / screenAspect);
        texture.offset.y = (1 - texture.repeat.y) / 2;
        screenMaterial.map.dispose();
        screenMaterial.map = texture;
        invalidate();
      },
      undefined,
      () => {},
    );
  }

  // Low only needs the area light when the house lights are off. Keep
  // the large BRDF tables out of the initial renderer download.
  let lightReady = false,
    lightRequest = null,
    wantsBounce = false;
  function prepareBounce() {
    if (lightReady || lightRequest) return;
    lightRequest = import('three/addons/lights/RectAreaLightUniformsLib.js')
      .then(({ RectAreaLightUniformsLib }) => {
        if (closed) return;
        if (!T.UniformsLib.LTC_HALF_1) RectAreaLightUniformsLib.init();
        lightReady = true;
        bounce.visible = wantsBounce;
        invalidate();
      })
      .catch(() => {
        lightRequest = null;
      });
  }
  const bounce = new T.RectAreaLight(0xffe5c1, 4.5, room.screenWidth * 0.92, room.screenHeight * 0.92);
  bounce.position.set(0, room.screenY, room.screenZ + 0.13);
  bounce.lookAt(0, 2.2, 0);
  const ambient = new T.HemisphereLight(0xdedced, 0x7a4c41, 1.3);
  bounce.visible = false;
  scene.add(bounce, ambient);
  const fill = new T.DirectionalLight(0xffe7d0, 1.05);
  fill.position.set(-1, 8.7, -5.5);
  fill.target.position.set(0, 0.85, 1.0);
  Object.assign(fill.shadow.camera, { left: -11, right: 11, top: 14, bottom: -14, near: 0.5, far: 34 });
  fill.shadow.camera.updateProjectionMatrix();
  fill.shadow.bias = -0.00022;
  fill.shadow.normalBias = 0.043;
  fill.shadow.radius = 3;
  scene.add(fill, fill.target);
  const rearFill = new T.DirectionalLight(0xffc69d, 0.76);
  rearFill.position.set(1, 7.8, 9);
  scene.add(rearFill);

  const chairMaterials = {
    Fabric: fabric,
    Shell: pbr(0xffffff, {
      vertexColors: true,
      roughness: 0.72,
      normalMap: fabric.normalMap,
      normalScale: new T.Vector2(0.1, 0.1),
    }),
    Piping: pbr(0x9d6767, { roughness: 0.94 }),
    Metal: pbr(0x292827, { roughness: 0.44, metalness: 0.46 }),
    Cup: pbr(0x100e0e),
  };
  const upholstery = { Standard: 0x5d6874, Gold: 0xad731b, Premium: 0xa6416e };
  const matrix = new T.Matrix4();
  const color = new T.Color();
  const seatInstances = createSeatBatches(
    scene,
    [model, light ?? model, distant ?? light ?? model],
    chairMaterials,
  );
  seats.forEach(({ tier }, i) => seatInstances.setColor(i, upholstery[tier]));

  let needsDetail = deferDetail && Boolean(light || distant);
  async function loadDetail() {
    if (!needsDetail) return false;
    needsDetail = false;
    try {
      const detail = await gltfLoader.loadAsync(seatModel);
      if (closed) {
        detail.scene.traverse((part) => part.geometry?.dispose());
        return false;
      }
      seatInstances.replaceDetail(detail);
      return true;
    } catch {
      // Keep the standard model usable and retry on the next quality switch.
      needsDetail = true;
      return false;
    }
  }

  // Each base gets a baked ambient contact decal at all quality settings.
  const contact = canvasTexture(64, 64, (ctx) => {
    const gradient = ctx.createRadialGradient(32, 32, 4, 32, 32, 31);
    gradient.addColorStop(0, 'rgba(10,6,7,.72)');
    gradient.addColorStop(0.38, 'rgba(10,6,7,.48)');
    gradient.addColorStop(1, 'rgba(10,6,7,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  });
  const contactGeometry = new T.PlaneGeometry(0.82, 0.87);
  contactGeometry.rotateX(-Math.PI / 2);
  const contacts = new T.InstancedMesh(
    contactGeometry,
    new T.MeshBasicMaterial({
      map: contact,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    seats.length,
  );
  const plates = numberPlates();
  scene.add(plates);
  const ledGeometry = new T.BoxGeometry(0.215, 0.027, 0.045);
  const markers = new T.InstancedMesh(
    ledGeometry,
    new T.MeshBasicMaterial({ color: 0xffffff }),
    seats.length,
  );
  const accentGeometry = new T.BoxGeometry(0.43, 0.051, 0.055);
  const accents = new T.InstancedMesh(
    accentGeometry,
    new T.MeshBasicMaterial({ color: 0xffffff }),
    seats.length,
  );
  for (let i = 0; i < seats.length; i++) {
    const { x, y, z } = seats[i];
    contacts.setMatrixAt(i, matrix.makeTranslation(x, y + 0.003, z - 0.025));
    markers.setMatrixAt(i, matrix.makeTranslation(x, y + 1.15, z + 0.306));
  }
  scene.add(contacts, markers, accents);
  accents.frustumCulled = false;
  const ledColors = {
    booked: 0x6d869e,
    reserved: 0xc47a40,
    selected: 0x69ffd2,
    focus: 0xffffff,
    hover: 0xffe3a4,
  };
  let dimmed = false,
    audience = false;
  let lastStatuses, lastSelected, lastHovered, lastFocus;
  function updateIndicators(statuses, selected, hovered, focus) {
    lastStatuses = statuses;
    lastSelected = selected;
    lastHovered = hovered;
    lastFocus = focus;
    let active = 0;
    for (let i = 0; i < seats.length; i++) {
      const { id, x, y, z, tier } = seats[i];
      const accent = focus === id ? 'focus' : selected.has(id) ? 'selected' : hovered === id ? 'hover' : '';
      const cloth = audience
        ? upholstery[tier]
        : selected.has(id)
          ? 0x00967a
          : focus === id
            ? 0xe5d5ad
            : upholstery[tier];
      seatInstances.setColor(i, cloth);
      markers.setColorAt(i, color.set(ledColors[accent || statuses.get(id)] ?? tiers[tier].color));
      // A short mint bar floats just above the selected chair back.
      if (!accent) continue;
      matrix.makeTranslation(x, y + 1.17, z + 0.332);
      accents.setMatrixAt(active, matrix);
      accents.setColorAt(active++, color.setHex(ledColors[accent]));
    }
    markers.instanceColor.needsUpdate = true;
    accents.count = active;
    if (active) accents.instanceColor.needsUpdate = true;
    accents.instanceMatrix.needsUpdate = true;
  }
  function setLighting(lightsOff, lowQuality, fullLighting) {
    const sheen = fullLighting ? 0.16 : 0;
    if (fabric.sheen !== sheen) {
      fabric.sheen = sheen;
      fabric.needsUpdate = true;
    }
    for (const sconce of sconces) sconce.visible = !lightsOff && fullLighting;
    practical.color.setRGB(...(lightsOff ? [0.045, 0.027, 0.013] : [2.4, 1.48, 0.72]));
    practicalGlow.opacity = lightsOff ? 0 : fullLighting ? 0.65 : 1;
    spillMaterial.opacity = lightsOff ? 0.06 : 0.36;
    ambient.intensity = lightsOff ? 0.12 : 1.42;
    fill.intensity = lightsOff ? 0 : lowQuality ? 1.25 : 1.05;
    rearFill.intensity = lightsOff ? 0 : 0.76;
    // Keep the screen, exit signs and a faint path along the stairs visible.
    wantsBounce = lightsOff || !lowQuality;
    if (wantsBounce) prepareBounce();
    bounce.visible = lightReady && wantsBounce;
    bounce.intensity = lightsOff ? 2.6 : 4.5;
    stepLight.color.setRGB(...(lightsOff ? [0.45, 0.23, 0.076] : [2.35, 1.12, 0.35]));
    lowLight.color.setRGB(...(lightsOff ? [0.23, 0.11, 0.04] : [0.48, 0.25, 0.095]));
    dimmed = lightsOff;
    plates.material.color.setHex(lightsOff ? 0x3b3634 : 0xb6ab9e);
  }

  return {
    roof,
    cancelLoading() {
      closed = true;
    },
    setAudienceView(seated, camera) {
      if (seated !== audience) {
        audience = seated;
        if (lastStatuses) updateIndicators(lastStatuses, lastSelected, lastHovered, lastFocus);
      }
      // Back-facing plates cannot contribute when above the ceiling looking down.
      const normalZ = Math.cos(0.164),
        normalY = -Math.sin(0.164);
      plates.visible =
        normalZ * (camera.position.z - (room.first - 0.16 + 0.353)) +
          normalY * (camera.position.y - (seatRows[11][0].y + 0.995)) >
        0;
      markers.visible = !seated && !dimmed;
      accents.visible = markers.visible && accents.count > 0;
    },
    fill,
    seatInstances,
    loadDetail,
    targets: [...seatInstances.batches, markers],
    screen,
    setLighting,
    updateIndicators,
  };
}
