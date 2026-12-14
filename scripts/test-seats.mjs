import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createServer } from 'vite';

// Vite resolves the same import.meta.glob assets as the browser. Middleware
// mode needs no listening port and runs the production seat modules as-is.
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { seats } = await server.ssrLoadModule('/js/seats.js');
  const { createSeatBatches } = await server.ssrLoadModule('/js/seat-batches.js');
  const { seatInteraction } = await server.ssrLoadModule('/js/seat-interaction.js');
  const models = await Promise.all(
    ['', '-light', '-distant'].map(async (suffix) => {
      const path = new URL('../assets/models/cinema-seat' + suffix + '.glb', import.meta.url);
      return new GLTFLoader().parseAsync(Uint8Array.from(await readFile(path)).buffer, '');
    }),
  );
  const scene = new T.Scene();
  const materials = Object.fromEntries(
    ['Fabric', 'Shell', 'Metal', 'Cup', 'Piping'].map((name) => [name, new T.MeshBasicMaterial()]),
  );
  const layout = createSeatBatches(scene, models, materials);
  const camera = new T.PerspectiveCamera(55, 1, 0.05, 80);
  const canvas = new EventTarget();
  canvas.style = {};
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
  let picked = null;
  const controls = seatInteraction(
    canvas,
    { mode: 'overhead', camera },
    layout.batches,
    () => null,
    (seat) => (picked = seat),
    () => {},
  );
  let count = 0;
  function check(seat, quality, height, full = false) {
    const aim = new T.Vector3(seat.x, seat.y + 0.47, seat.z - 0.12);
    camera.position.copy(aim).add(new T.Vector3(0, full ? 18 : 3, 0.08));
    camera.lookAt(aim);
    layout.update(camera, quality, height, false);
    const visible = layout.batches.filter((b) => b.name === 'Fabric').reduce((n, b) => n + b.count, 0);
    if (!full) assert.ok(visible < seats.length && visible > 0);
    picked = null;
    for (const type of ['pointerdown', 'pointerup'])
      canvas.dispatchEvent(
        Object.assign(new Event(type), {
          isPrimary: true,
          pointerId: 1,
          button: 0,
          clientX: 400,
          clientY: 400,
        }),
      );
    assert.equal(picked?.id, seat.id, quality + ' hit for ' + seat.id);
    count++;
  }
  assert.equal(seats.length, 168);
  for (const seat of seats) {
    check(seat, 'Low', 700, true);
    check(seat, 'Medium', 480);
    check(seat, 'High', 800);
    check(seat, 'Ultra', 1200);
  }
  controls.dispose();
  console.log('Passed ' + count + ' raycasts across all seats, three GLBs and four quality profiles.');
  const memory = new Map();
  globalThis.localStorage = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  };
  // Exercise the no-Web-Locks path consistently across Node releases.
  Object.defineProperty(globalThis, 'navigator', { value: {} });
  globalThis.sessionStorage = { getItem: () => '{', removeItem: () => {} };
  const { getDraft, getBookings, inventory, confirmBooking } =
    await server.ssrLoadModule('/js/booking-store.js');
  assert.equal(getDraft(), null);
  const key = 'cineview.bookings.v1';
  const show = {
    film: { id: 'ramayana', title: 'Ramayana' },
    theatre: { id: 'hall', name: 'Hall' },
    date: '2027-01-02',
    time: '19:00',
  };
  const seatId = seats.find((s) => inventory(show).get(s.id) === 'available').id;
  for (const corrupt of ['{}', '{']) {
    memory.set(key, corrupt);
    assert.deepEqual(getBookings(), []);
    await assert.rejects(confirmBooking(show, [seatId], {}, 'Demo'), /saved tickets/);
    assert.equal(memory.get(key), corrupt);
  }
  const legacy = { id: 'original', date: show.date, time: show.time, seats: ['A1'], extra: 'preserve' };
  memory.set(key, JSON.stringify([legacy]));
  await confirmBooking(show, [seatId, seatId], { name: 'Test' }, 'Demo');
  assert.deepEqual(getBookings()[1], legacy);
  assert.deepEqual(getBookings()[0].seats, [seatId]);
  await assert.rejects(confirmBooking(show, [seatId], {}, 'Demo'), /no longer available/);
  console.log('Passed damaged history, draft recovery, legacy preservation and duplicate booking checks.');
} finally {
  await server.close();
}
