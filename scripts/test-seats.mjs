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
  const { seats, sightline, room } = await server.ssrLoadModule('/js/seats.js');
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
  const { adjacentSeats } = await server.ssrLoadModule('/js/seat-groups.js');
  const free = new Map(seats.map((s) => [s.id, 'available']));
  for (const [count, windows] of [
    [2, 11],
    [3, 8],
    [4, 5],
    [5, 2],
    [6, 1],
  ]) {
    const matches = adjacentSeats(free, new Set(), count);
    assert.equal(matches.length, 12 * windows);
    for (const group of matches) {
      assert.equal(group.length, count);
      assert.ok(group.every((s, i) => s.row === group[0].row && (!i || Math.abs(s.x - group[i - 1].x) < 1)));
    }
  }
  free.set('F8', 'booked').set('G7', 'reserved');
  assert.deepEqual(
    adjacentSeats(free, new Set(['E6']), 6, 'Gold').map((group) => group[0].id),
    ['H5'],
  );
  assert.deepEqual(adjacentSeats(free, new Set(), 7), []);

  for (const seat of seats) {
    const { angle, distance } = sightline(seat);
    const eye = new T.Vector3(seat.x, seat.y + 1.193, seat.z - 0.074);
    const target = new T.Vector3(0, room.screenY, room.screenZ + 0.012);
    assert.ok(Math.abs(distance - eye.distanceTo(target)) < 1e-6);
    const edges = [-1, 1].map(
      (sign) => new T.Vector2((sign * room.screenWidth) / 2 - eye.x, target.z - eye.z),
    );
    assert.ok(Math.abs(angle - T.MathUtils.radToDeg(edges[0].angleTo(edges[1]))) < 1e-6);
  }
  console.log('Verified all 168 screen distances and horizontal angles.');

  for (const seat of seats) {
    check(seat, 'Low', 700, true);
    check(seat, 'Medium', 480);
    check(seat, 'High', 800);
    check(seat, 'Ultra', 1200);
  }
  controls.dispose();
  console.log('Passed ' + count + ' raycasts across all seats, three GLBs and four quality profiles.');
  // Compare the accelerated picker with Three's exhaustive instance scan,
  // including gaps, partial chairs and overlapping rows at oblique angles.
  const { createSeatHitTest } = await server.ssrLoadModule('/js/seat-hit-test.js');
  const pick = createSeatHitTest(layout.batches);
  const ray = new T.Raycaster();
  let matched = 0,
    hits = 0;
  for (const [x, y, z] of [
    [0, 18, 0.01],
    [-6, 5, 10],
    [5, 4, -7],
    [0, 6, 12],
  ]) {
    camera.position.set(x, y, z);
    camera.lookAt(0, 1.6, 0);
    layout.update(camera, 'High', 850, false);
    for (let i = 0; i < 120; i++) {
      ray.setFromCamera(new T.Vector2(((i % 12) - 5.5) / 6, (Math.floor(i / 12) - 4.5) / 5), camera);
      const hit = ray.intersectObjects(layout.batches, false)[0];
      const expected = hit ? seats[hit.object.userData.slots.indexOf(hit.instanceId)] : null;
      assert.equal(pick(ray), expected, 'Mismatch at ' + [x, y, z, i].join(','));
      if (hit) hits++;
      matched++;
    }
  }
  assert.ok(hits > 0 && hits < matched);
  console.log('Matched Three.js on ' + hits + ' seat hits and ' + (matched - hits) + ' misses.');
  const { ticketCalendar } = await server.ssrLoadModule('/js/calendar.js');
  const demo = {
    id: 'CV-TEST',
    date: '2026-12-15',
    time: '00:15',
    currency: 'INR',
    film: 'रामायण'.repeat(20) + '\nBEGIN:TEST',
    theatre: 'Mumbai',
    room: '1',
    seats: ['F1', 'F2'],
    email: 'private@example.com',
  };
  const calendar = ticketCalendar(demo, 165);
  assert.ok(calendar.includes('DTSTART:20261214T184500Z'));
  assert.ok(calendar.includes('DURATION:PT165M'));
  assert.ok(calendar.split('\r\n').every((line) => Buffer.byteLength(line) <= 75));
  assert.ok(!calendar.includes(demo.email) && !calendar.includes('\r\nBEGIN:TEST'));
  assert.equal(ticketCalendar({ ...demo, currency: undefined }), null);
  assert.equal(ticketCalendar({ ...demo, time: '28:61' }), null);
  console.log('Passed calendar timezone, Unicode folding, privacy and legacy tests.');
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
