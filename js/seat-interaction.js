import * as T from 'three';
import { seats } from './seats.js';

// Only the visible GLB parts and their headrest lights are targets. Instance
// slots are mapped back to stable seat numbers. A miss between chairs must stay a miss.
export function seatInteraction(canvas, controller, targets, pinAt, onSelect, onHover) {
  const coords = new T.Vector2();
  const ray = new T.Raycaster();
  const events = new AbortController();
  let pointer = null,
    hovered = null,
    lastHover = 0;
  const active = () => controller.mode !== 'seat' && !controller.moving;
  const listen = (type, fn) => canvas.addEventListener(type, fn, { signal: events.signal });
  function pick(x, y) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    coords.set((2 * (x - rect.left)) / rect.width - 1, 1 - (2 * (y - rect.top)) / rect.height);
    if (Math.abs(coords.x) > 1 || Math.abs(coords.y) > 1) return null;
    const pin = pinAt(x, y);
    if (pin) return pin;
    ray.setFromCamera(coords, controller.camera);
    const hit = ray.intersectObjects(targets, false)[0];
    return hit ? seats[hit.object.userData.seatIndices?.[hit.instanceId] ?? hit.instanceId] : null;
  }
  function clear() {
    pointer = null;
    if (hovered) onHover(null);
    hovered = null;
    canvas.style.cursor = '';
  }
  listen('pointerdown', (event) => {
    clear();
    if (!event.isPrimary || !active() || event.button !== 0) return;
    pointer = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  listen('pointermove', (event) => {
    if (pointer) {
      if (
        pointer.id !== event.pointerId ||
        Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 7
      )
        pointer.dragged = true;
      return;
    }
    if (event.pointerType === 'touch' || event.buttons || !active() || event.timeStamp - lastHover < 55)
      return;
    lastHover = event.timeStamp;
    const seat = pick(event.clientX, event.clientY);
    if (!seat) return clear();
    hovered = seat;
    canvas.style.cursor = 'pointer';
    onHover(seat, event);
  });
  listen('pointerup', (event) => {
    const origin = pointer;
    pointer = null;
    if (
      !origin ||
      event.pointerId !== origin.id ||
      origin.dragged ||
      !active() ||
      Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 7
    )
      return;
    // Use initial contact, before the finger can drift into another row.
    const seat = pick(origin.x, origin.y);
    onSelect(seat);
  });
  listen('pointerleave', clear);
  listen('pointercancel', clear);
  return {
    clear,
    dispose() {
      events.abort();
    },
  };
}
