import { Matrix4, Vector3 } from 'three';
import { seatById, seats } from './seats.js';
import { tiers } from './data.js';

// Project guides from the model coordinates. They follow the live camera
// without introducing another set of interactive seat hit boxes.
export function seatLabels(holder) {
  const layer = document.createElement('div');
  layer.className = 'seat-labels';
  layer.setAttribute('aria-hidden', 'true');
  holder.append(layer);
  const point = new Vector3();
  const labels = new Map();
  const guides = document.createElement('div');
  layer.append(guides);
  guides.hidden = true;
  let inventory, numbers, lastWidth, lastHeight, lastMode;
  const previous = new Matrix4(),
    view = new Matrix4();
  let dirty = true;
  const buildGuides = () =>
    seats.map((seat) => {
      const node = document.createElement('i');
      guides.append(node);
      let row;
      if (seat.col === 0 || seat.col === 13) {
        row = document.createElement('b');
        row.textContent = seat.letter;
        row.style.color = tiers[seat.tier].color;
        guides.append(row);
      }
      return { seat, node, row };
    });

  function sync(selected, focus, status) {
    dirty = true;
    inventory = status;
    const ids = new Set(selected);
    if (focus) ids.add(focus);
    for (const [id, node] of labels)
      if (!ids.has(id)) {
        node.remove();
        labels.delete(id);
      }
    for (const id of ids) {
      if (!labels.has(id)) {
        const node = document.createElement('span');
        node.textContent = id;
        node.hidden = true;
        layer.append(node);
        labels.set(id, node);
      }
      const node = labels.get(id);
      node.classList.toggle('focus', id === focus);
      node.classList.toggle('in-cart', selected.has(id));
    }
  }

  function guide(node, x, y, z, camera, width, height) {
    point.set(x, y, z).project(camera);
    node.hidden = Math.abs(point.z) > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1;
    if (!node.hidden) {
      node.style.left = ((1 + point.x) * width) / 2 + 'px';
      node.style.top = ((1 - point.y) * height) / 2 + 'px';
    }
  }
  function overhead(camera, width, height) {
    // Only draw column numbers when the spacing can accommodate two digits.
    const showNumbers = (height * camera.projectionMatrix.elements[5] * 0.755) / (2 * camera.position.y) > 18;
    for (const { seat, node, row } of numbers) {
      const { id, x, y, z, col } = seat;
      if (row) guide(row, x + Math.sign(x) * 0.94, y + 0.62, z, camera, width, height);
      const state = inventory.get(id);
      const open = state === 'available';
      if (labels.has(id) || (open && !showNumbers)) {
        node.hidden = true;
        continue;
      }
      const text = open ? String(col + 1) : state === 'booked' ? '×' : '–';
      if (node.textContent !== text) node.textContent = text;
      if (node.className !== state) node.className = state;
      guide(node, x, y + 0.62, z, camera, width, height);
    }
  }
  function render(controller) {
    const hidden = controller.mode === 'seat' || controller.moving;
    if (layer.hidden !== hidden) layer.hidden = hidden;
    if (hidden) return;
    const width = holder.clientWidth,
      height = holder.clientHeight;
    view.multiplyMatrices(controller.camera.projectionMatrix, controller.camera.matrixWorldInverse);
    if (
      !dirty &&
      lastMode === controller.mode &&
      width === lastWidth &&
      height === lastHeight &&
      previous.equals(view)
    )
      return;
    dirty = false;
    previous.copy(view);
    lastWidth = width;
    lastHeight = height;
    lastMode = controller.mode;
    guides.hidden = controller.mode !== 'overhead' || !inventory;
    if (!labels.size && guides.hidden) return;
    if (!guides.hidden) {
      numbers ??= buildGuides();
      overhead(controller.camera, width, height);
    }
    const points = [];
    for (const [id, node] of labels) {
      const seat = seatById.get(id);
      point.set(seat.x, seat.y + 1.17, seat.z + 0.32).project(controller.camera);
      const x = ((1 + point.x) * width) / 2,
        y = ((1 - point.y) * height) / 2;
      node.hidden = Math.abs(point.z) > 1 || x < 0 || x > width || y < 0 || y > height;
      if (!node.hidden) points.push({ node, x, y });
    }
    const placed = [];
    points.sort(
      (a, b) => Number(b.node.classList.contains('focus')) - Number(a.node.classList.contains('focus')),
    );
    for (const p of points) {
      const { x, y, node } = p;
      // Fit an adjacent label on the opposite side of its anchor before
      // reducing it to a dot. Never place it over a different seat pin.
      const blocked = (center) =>
        center < 13 ||
        center > height - 13 ||
        placed.some((q) => Math.abs(q.x - x) < 37 && Math.abs(q.center - center) < 27) ||
        points.some((q) => q !== p && Math.abs(q.x - x) < 20 && Math.abs(q.y - center) < 16);
      const aboveBlocked = blocked(y - 17);
      const below = aboveBlocked && (y < 30 || !blocked(y + 17));
      const center = y + (below ? 17 : -17);
      const dot = aboveBlocked && !below && !node.classList.contains('focus');
      node.classList.toggle('dot', dot);
      if (!dot) placed.push({ x, center });
      node.style.left = x + 'px';
      node.style.top = y + 'px';
      node.classList.toggle('below', below);
    }
  }
  function pinAt(x, y) {
    if (layer.hidden) return null;
    for (const [id, node] of labels) {
      if (node.hidden) continue;
      const rect = node.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return seatById.get(id);
    }
    return null;
  }
  return { sync, render, pinAt, destroy: () => layer.remove() };
}
