import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { room, seatEye } from './seats.js';

const vec = (x, y, z) => new T.Vector3(x, y, z);
const screenZ = room.screenZ + 0.012;
const screenCorners = [-1, 1].flatMap((side) =>
  [-1, 1].map((height) =>
    vec((side * room.screenWidth) / 2, room.screenY + (height * room.screenHeight) / 2, screenZ),
  ),
);
const worldUp = vec(0, 1, 0);

function seatFraming(eye) {
  // Aim between the two screen edges so the near edge of a corner view stays visible.
  const towardEdge = (side) =>
    vec((side * room.screenWidth) / 2, room.screenY, screenZ)
      .sub(eye)
      .normalize();
  const forward = towardEdge(-1).add(towardEdge(1)).normalize();
  const right = forward.clone().cross(worldUp).normalize();
  const up = right.clone().cross(forward);
  let halfWidth = 0;
  let halfHeight = 0;
  for (const corner of screenCorners) {
    const offset = corner.clone().sub(eye);
    const depth = offset.dot(forward);
    halfWidth = Math.max(halfWidth, Math.abs(offset.dot(right)) / depth);
    halfHeight = Math.max(halfHeight, Math.abs(offset.dot(up)) / depth);
  }
  return { forward, halfWidth, halfHeight };
}
const overviewTarget = vec(0, 3.3, 3.5);
const overviewPosition = vec(0, 8.0, 12.97);
const clamp = T.MathUtils.clamp;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function cinemaCamera(element, invalidate) {
  const camera = new T.PerspectiveCamera(51, 1, 0.064, 80);
  camera.position.copy(overviewPosition);
  const controls = new OrbitControls(camera, element);
  controls.target.copy(overviewTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.14;
  controls.rotateSpeed = 0.47;
  controls.zoomSpeed = 0.72;
  controls.panSpeed = 0.67;
  controls.minDistance = 3;
  controls.maxDistance = 27;
  controls.minPolarAngle = 0.13;
  controls.maxPolarAngle = 1.51;
  controls.touches.ONE = T.TOUCH.ROTATE;
  controls.touches.TWO = T.TOUCH.DOLLY_PAN;
  controls.update();
  controls.addEventListener('change', invalidate);

  const events = new AbortController();
  const options = { signal: events.signal };
  let mode = 'overview';
  let flight = null;
  let drag = null;
  let yaw = 0,
    pitch = 0;
  let framing;
  const direction = new T.Vector3();
  const pointer = (event) => ({ x: event.clientX, y: event.clientY, id: event.pointerId });

  function seatLook(dx, dy) {
    yaw = (yaw + dx) % (2 * Math.PI);
    pitch = clamp(pitch + dy, -0.66, 1.12);
    direction.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(direction.add(camera.position));
    invalidate();
  }

  element.addEventListener(
    'pointerdown',
    (event) => {
      if (mode !== 'seat' || flight || drag || event.button > 0) return;
      drag = pointer(event);
      element.setPointerCapture(event.pointerId);
    },
    options,
  );
  element.addEventListener(
    'pointermove',
    (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      seatLook((event.clientX - drag.x) * 0.0036, (event.clientY - drag.y) * 0.0036);
      drag = pointer(event);
    },
    options,
  );
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    element.addEventListener(type, () => (drag = null), options);

  function fitFov() {
    const aspect = camera.aspect;
    if (mode === 'seat') {
      // Fit the real screen from this seat, accounting for portrait viewports and angled rows.
      const halfFov = Math.max(framing.halfWidth / aspect, framing.halfHeight) / 0.89;
      camera.fov = clamp(T.MathUtils.radToDeg(2 * Math.atan(halfFov)), 27, 163);
    } else if (mode === 'overhead') {
      // Fit both outside seats and the first/last row in portrait and landscape.
      camera.fov = clamp(T.MathUtils.radToDeg(2 * Math.atan(Math.max(9.65, 7.4 / aspect) / 19.4)), 50, 97);
    } else camera.fov = aspect < 0.74 ? 65 : 59;
    camera.updateProjectionMatrix();
  }

  function start(next, end, target, safe = false) {
    const adjacent =
      mode === 'seat' && next === 'seat' && !flight && Math.abs(camera.position.y - end.y) < 0.001;
    const fromFov = camera.fov;
    mode = next;
    drag = null;
    controls.enabled = false;
    fitFov();
    element.setAttribute('aria-busy', String(!reducedMotion.matches));
    if (reducedMotion.matches) {
      camera.position.copy(end);
      controls.target.copy(target);
      camera.lookAt(target);
      flight = null;
      controls.enabled = mode !== 'seat';
    } else {
      const origin = camera.position.clone();
      const facing = camera.getWorldDirection(vec(0, 0, 0));
      const fromTarget = origin
        .clone()
        .addScaledVector(facing, Math.max(3, origin.distanceTo(controls.target)));
      const top = 7.42;
      const waypoints =
        safe && !adjacent
          ? [origin, vec(origin.x, top, origin.z), vec(end.x, top, end.z), end]
          : [origin, end];
      flight = {
        waypoints,
        fromTarget,
        target,
        fromFov,
        toFov: camera.fov,
        start: performance.now(),
        duration: adjacent ? 480 : safe ? 1370 : 780,
      };
    }
    invalidate();
  }

  function overview() {
    controls.maxDistance = 25;
    controls.minDistance = 3.1;
    controls.minPolarAngle = 0.13;
    controls.maxPolarAngle = 1.5;
    start('overview', overviewPosition.clone(), overviewTarget.clone(), mode === 'seat');
  }

  function overhead() {
    const height = 22.5;
    controls.minDistance = 10;
    controls.maxDistance = 34;
    controls.minPolarAngle = 0.06;
    controls.maxPolarAngle = 0.76;
    const target = vec(0, 1.35, 2.4);
    start('overhead', vec(0, height, 4.2), target, mode === 'seat');
  }

  function fromSeat(seat) {
    const { x, y, z } = seatEye(seat);
    const eye = vec(x, y, z);
    framing = seatFraming(eye);
    const { forward: toward } = framing;
    yaw = Math.atan2(toward.x, -toward.z);
    pitch = Math.asin(toward.y);
    start('seat', eye, eye.clone().addScaledVector(toward, room.rear - screenZ), true);
  }

  function keepInside() {
    if (mode === 'overhead') {
      controls.target.x = clamp(controls.target.x, -4, 4);
      controls.target.z = clamp(controls.target.z, -6, 6);
      controls.target.y = clamp(controls.target.y, 0.4, 4);
      return;
    }
    controls.target.x = clamp(controls.target.x, -6, 6);
    controls.target.y = clamp(controls.target.y, 3.25, 6.8);
    controls.target.z = clamp(controls.target.z, -10, 8);
    camera.position.x = clamp(camera.position.x, -7.77, 7.77);
    camera.position.y = clamp(camera.position.y, 3.47, 8.05);
    camera.position.z = clamp(camera.position.z, -12.1, 13.0);
    // Keep the orbit camera above the headrests on the raked platforms.
    const row = clamp(Math.floor((camera.position.z - room.first + 0.62) / room.pitch), 0, 11);
    if (camera.position.z > room.first - 0.68) {
      camera.position.y = Math.max(camera.position.y, room.base + row * room.rise + 1.39);
    }
    camera.lookAt(controls.target);
  }

  // Measured path interpolation follows clear overhead corridors between rows.
  // Zero velocity and acceleration at either end of a camera flight.
  const easing = (value) => T.MathUtils.smootherstep(value, 0, 1);
  function update(now) {
    if (flight) {
      const t = clamp((now - flight.start) / flight.duration, 0, 1);
      camera.fov = T.MathUtils.lerp(flight.fromFov, flight.toFov, easing(t));
      camera.updateProjectionMatrix();
      const count = flight.waypoints.length - 1;
      const time = t * count;
      const segment = Math.min(count - 1, Math.floor(time));
      camera.position.lerpVectors(
        flight.waypoints[segment],
        flight.waypoints[segment + 1],
        easing(time - segment),
      );
      controls.target.lerpVectors(flight.fromTarget, flight.target, easing(t));
      camera.lookAt(controls.target);
      if (t === 1) {
        flight = null;
        element.setAttribute('aria-busy', 'false');
        controls.enabled = mode !== 'seat';
      }
      return true;
    }
    if (mode === 'seat') return false;
    const moving = controls.update();
    keepInside();
    return moving;
  }

  function zoom(factor) {
    if (mode === 'seat') return;
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(clamp(offset.length() * factor, controls.minDistance, controls.maxDistance));
    camera.position.copy(controls.target).add(offset);
    keepInside();
    invalidate();
  }

  function keyboard(event) {
    if (flight) return;
    const x = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
    const y = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
    if (x || y) {
      event.preventDefault();
      if (mode === 'seat') seatLook(x * 0.085, y * -0.085);
      else if (event.shiftKey) {
        const offset = vec(x * 0.35, 0, y * 0.35).applyQuaternion(camera.quaternion);
        camera.position.add(offset);
        controls.target.add(offset);
        keepInside();
      } else {
        const orbit = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
        orbit.theta -= x * 0.085;
        orbit.phi = clamp(orbit.phi + y * 0.085, controls.minPolarAngle, controls.maxPolarAngle);
        camera.position.setFromSpherical(orbit).add(controls.target);
        keepInside();
      }
      invalidate();
    } else if (['+', '=', '-', '_'].includes(event.key)) {
      event.preventDefault();
      zoom(['+', '='].includes(event.key) ? 0.85 : 1.18);
    } else if (event.key === 'Home') {
      event.preventDefault();
      element.dispatchEvent(new Event('theatre-reset'));
    }
  }
  element.addEventListener('keydown', keyboard);
  return {
    camera,
    controls,
    overview,
    overhead,
    fromSeat,
    update,
    zoom,
    resize(width, height) {
      camera.aspect = width / height;
      fitFov();
      if (flight) flight.toFov = camera.fov;
    },
    get mode() {
      return mode;
    },
    get moving() {
      return Boolean(flight);
    },
    destroy() {
      events.abort();
      controls.removeEventListener('change', invalidate);
      controls.dispose();
      element.removeEventListener('keydown', keyboard);
    },
  };
}
