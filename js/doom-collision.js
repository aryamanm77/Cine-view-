const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const tau = 2 * Math.PI;
const spinStart = 1.55;
const spinLength = 2.7;
const spinCount = 3;
const contactAt = 2.46;
export const impactTime = Math.round((contactAt + spinLength) * 1000);
const impact = impactTime / 1000;
const quadrants = [0, 1, 3, 2];

// Draw the four marks as monochrome silhouettes so they stay readable in the glow.
function emblem(index) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 192;
  const ctx = sprite.getContext('2d');
  ctx.translate(96, 96);
  ctx.scale(80, 80);
  const face = new Path2D();
  face.arc(0, 0, 0.98, 0, tau);
  const surface = ctx.createLinearGradient(-0.86, -0.85, 0.77, 0.81);
  surface.addColorStop(0, '#f1ffcb');
  surface.addColorStop(0.28, '#dfff97');
  surface.addColorStop(0.4, '#e4ffa1');
  surface.addColorStop(0.67, '#d5f58c');
  surface.addColorStop(0.82, '#edffbe');
  surface.addColorStop(1, '#badc76');
  ctx.fillStyle = surface;
  ctx.fill(face);

  ctx.save();
  ctx.clip(face);
  for (let grain = 0; grain < 2100; grain++) {
    ctx.fillStyle = grain % 3 ? 'rgba(225,240,204,.13)' : 'rgba(26,45,36,.19)';
    ctx.fillRect(Math.random() * 2 - 1, Math.random() * 2 - 1, 0.01 + Math.random() * 0.15, 0.013);
  }
  ctx.restore();

  const rim = ctx.createLinearGradient(-1, -1, 0.85, 0.9);
  rim.addColorStop(0, '#e1efce');
  rim.addColorStop(0.45, '#5e775b');
  rim.addColorStop(0.74, '#bacdb2');
  rim.addColorStop(1, '#27372d');
  const bevel = new Path2D();
  bevel.arc(0, 0, 0.91, 0, tau);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 0.115;
  ctx.stroke(bevel);
  const ink = '#2a4d09';
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.lineWidth = [0.09, 0.073, 0.14, 0.108][index];
  ctx.beginPath();
  if (index === 0) ctx.arc(0.015, 0.02, 0.59, -1.49, 1.92);
  else ctx.arc(0, 0, 0.65, 0, tau);
  ctx.stroke();
  if (index === 0) {
    // Leave the lower-left break in the ring for the extended A stroke.
    ctx.beginPath();
    ctx.arc(0.015, 0.02, 0.59, 2.53, 4.65);
    ctx.stroke();
    ctx.fill(
      new Path2D(
        'M-.62 .69 L.085 -.75 H.245 L.44 .47 H.235 L.166 .13 L.003 .13 L-.398 .69 Z M.065 -.063 H.135 L.095 -.31 Z',
      ),
      'evenodd',
    );
    ctx.strokeStyle = '#dcfca2';
    ctx.lineWidth = 0.04;
    const arrow = new Path2D('M-.18 .024 H.153 V-.084 L.365 .114 .167 .285 V.192 H-.265 Z');
    ctx.fill(arrow);
    ctx.stroke(arrow);
  } else if (index === 1) {
    ctx.lineWidth = 0.11;
    ctx.lineJoin = 'round';
    ctx.stroke(new Path2D('M.28 .61 V-.54 L-.43 .21 H.57'));
  } else if (index === 2) {
    ctx.lineWidth = 0.235;
    ctx.stroke(new Path2D('M-.46 -.46 L.46 .46 M.46 -.46 L-.46 .46'));
  } else {
    ctx.fill(
      new Path2D(
        'M0 -.54 Q.19 -.59 .36 -.46 L.48 -.54 L.52 -.32 .58 -.16 .51 .19 .38 .33 .31 .48 0 .59 -.31 .48 -.38 .33 -.51 .19 -.58 -.16 -.52 -.32 -.48 -.54 -.36 -.46 Q-.19 -.59 0 -.54 Z',
      ),
    );
    ctx.strokeStyle = '#dcfca2';
    ctx.lineWidth = 0.055;
    ctx.lineJoin = 'round';
    ctx.stroke(
      new Path2D(
        'M-.39 -.45 Q0 -.64 .39 -.45 L.31 -.26 .29 -.11 .12 .02 .11 .11 0 .17 -.11 .11 -.12 .02 -.29 -.11 -.31 -.26 Z M-.55 .04 L-.41 -.035 -.26 .02 -.12 .15 -.24 .24 -.4 .16 Z M.55 .04 L.41 -.035 .26 .02 .12 .15 .24 .24 .4 .16 Z M-.46 .21 L-.29 .34 -.24 .46 -.12 .47 -.09 .32 0 .27 .09 .32 .12 .47 .24 .46 .29 .34 .46 .21 M-.14 .53 L0 .56 .14 .53',
      ),
    );
  }
  for (const [x, y] of [
    [-0.71, 0.21],
    [0.71, -0.22],
    [-0.4, -0.68],
    [0.45, 0.67],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, 0.025, 0, tau);
    ctx.fill();
  }
  return sprite;
}

// Cache the jagged electric edge separately so it can move around an
// upright emblem without rotating the mark itself.
function energySprite() {
  const image = document.createElement('canvas');
  image.width = image.height = 256;
  const ctx = image.getContext('2d');
  ctx.translate(128, 128);
  const spikes = [104, 94, 115, 91, 110, 96, 119, 98, 108, 92, 116, 100];
  const shape = new Path2D();
  for (const [i, length] of spikes.entries()) {
    const a = (i * tau) / spikes.length;
    for (const [offset, r] of [
      [0, 79],
      [0.17, length],
      [0.33, 91],
      [0.43, 86],
    ]) {
      shape.lineTo(Math.cos(a + offset) * r, Math.sin(a + offset) * r);
    }
  }
  shape.closePath();
  ctx.fillStyle = '#65b31c94';
  ctx.fill(shape);
  ctx.strokeStyle = '#a4f745';
  ctx.shadowColor = '#98fb35';
  ctx.shadowBlur = 16;
  ctx.lineWidth = 5;
  ctx.stroke(shape);
  return image;
}

function pose(t, index, portraitSpread, orbit = 0) {
  const arrive = ease((t - 0.2) / 0.96);
  const grip = ease((t - 1.72) / 0.5);
  const snap = ease((t - 2.19) / (contactAt - 2.19));
  const side = index % 2 ? 1 : -1;
  const angle =
    (-3 * Math.PI) / 4 +
    (quadrants[index] * Math.PI) / 2 +
    0.25 * (1 - arrive) +
    0.052 * Math.sin(t * 1.7 + index) +
    snap * 0.23 +
    orbit;
  const distance = 0.34 + 0.07 * (1 - arrive) - 0.098 * grip - 0.126 * snap;
  const yaw = side * (0.2 + 0.17 * Math.sin(t * 1.8 + index) + 0.52 * snap);
  const pitch = (index < 2 ? -1 : 1) * (0.13 + 0.37 * snap);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * (portraitSpread + (0.78 - portraitSpread) * snap),
    yaw,
    pitch,
    tilt: side * (0.1 + snap * 0.21),
  };
}

function drawDisc(ctx, sprite, pose, radius, opacity) {
  const { x, y, yaw, pitch, tilt } = pose;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const rx = Math.cos(yaw);
  const ry = Math.cos(pitch);
  const side = ctx.createLinearGradient(-radius, -radius, radius, radius);
  side.addColorStop(0, '#9baa89');
  side.addColorStop(0.49, '#283e33');
  side.addColorStop(0.68, '#6b836e');
  side.addColorStop(1, '#13241d');
  ctx.fillStyle = side;
  for (let layer = 6; layer > 0; layer--) {
    ctx.beginPath();
    ctx.ellipse(
      Math.sin(yaw) * radius * layer * 0.043,
      -Math.sin(pitch) * radius * layer * 0.043,
      radius * rx,
      radius * ry,
      0,
      0,
      tau,
    );
    ctx.fill();
  }
  ctx.scale((radius * rx) / 80, (radius * ry) / 80);
  ctx.drawImage(sprite, -96, -96);
  ctx.restore();
}

// Build the dust texture once. The blast draws it at several depths, with
// each layer moving at its own speed and gradually losing contrast.
function dustSprite() {
  const size = 192;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext('2d');
  const pixels = ctx.createImageData(size, size);
  const noise = Float32Array.from({ length: 32 * 32 }, () => Math.random());
  function sample(x, y) {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const u = ease(x - i);
    const v = ease(y - j);
    const at = (a, b) => noise[(a & 31) + (b & 31) * 32];
    return (
      (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
    );
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const edge = 1 - ease(Math.hypot(u - 0.5, v - 0.5) * 2);
      const density =
        sample(5 * u, 5 * v) * 0.58 + sample(13 * u + 12, 13 * v) * 0.27 + sample(27 * u, 27 * v + 4) * 0.15;
      const light = clamp(density * 1.3 - v * 0.18 + (Math.random() - 0.5) * 0.13);
      const index = (y * size + x) * 4;
      pixels.data[index] = 57 + light * 107;
      pixels.data[index + 1] = 99 + light * 155;
      pixels.data[index + 2] = 8 + light * 50;
      pixels.data[index + 3] = 255 * edge * clamp((density - 0.24) * 2.4);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return sprite;
}

// Raise the arms into frame and keep their wrists at the bottom edge.
function moveHands(hands, size, t, contactTime, elapsed) {
  const rise = ease((t - 0.64) / 1.15);
  const lift = ease((t - 1.87) / 0.72) * (1 - ease((t - 3.38) / 0.77));
  const squeeze = ease((contactTime - 2.19) / (contactAt - 2.19));
  const retreat = ease(elapsed / 0.37);
  const recoil = (1 - Math.exp(-elapsed * 25)) * Math.exp(-elapsed * 4.2);

  hands.forEach((hand, side) => {
    const sign = side ? 1 : -1;
    const x = sign * size * (0.064 - 0.031 * squeeze + 0.04 * (1 - rise) + 0.05 * recoil);
    const y = size * (0.77 * (1 - rise) + 0.04 * recoil + 0.83 * retreat);
    // Extend upward from the wrist so a lift cannot expose the base of the sprite.
    const stretch = 1 + (0.15 * lift + 0.036 * squeeze) / 0.79;
    const angle = -sign * (5 * squeeze - 6 * recoil);
    hand.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scaleY(${stretch})`;
    hand.style.opacity = ease((t - 0.42) / 0.35) * (1 - retreat);
  });
}

export function createCollision(canvas, handStage) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const hands = [...handStage.children];
  let stageSize;
  const worlds = Array.from({ length: 4 }, (_, index) => emblem(index));
  const dust = dustSprite();
  const energy = energySprite();
  const clouds = Array.from({ length: 20 }, (_, i) => ({
    angle: i * 2.399 + Math.random() * 0.4,
    speed: 0.22 + Math.random() * 0.91,
    scale: 0.44 + Math.random() * 1.1,
    spin: Math.random() - 0.5,
  }));
  const particles = Array.from({ length: 370 }, (_, i) => ({
    angle: Math.random() * tau,
    speed: 0.07 + Math.random() ** 1.7 * 0.87,
    size: 0.001 + Math.random() ** 3 * 0.008,
    drag: 0.7 + Math.random() * 1.9,
    depth: 0.6 + Math.random() * 0.9,
    turn: Math.random() - 0.5,
    color: ['#8cc572', '#648f4c', '#afd78b', '#a3b877'][i % 4],
  }));
  function halo(x, y, r, color, alpha) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return (ms) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(1400000 / (w * h)));
    const cw = Math.round(w * ratio),
      ch = Math.round(h * ratio);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const t = ms / 1000;
    const size = Math.min(w, h * 0.91, 680);
    const handSize = Math.min(size, h * 0.72);
    if (stageSize !== handSize) {
      stageSize = handSize;
      handStage.style.setProperty('--stage', `${handSize}px`);
    }
    const unit = size * ratio;
    ctx.setTransform(unit, 0, 0, unit, cw / 2, ch * 0.48);
    ctx.clearRect(-cw / unit, -ch / unit, (2 * cw) / unit, (2 * ch) / unit);
    const portraitSpread = 1.1 + 1.15 * clamp((h / w - 1) / 0.9);
    const radius = 0.113;
    const spinning = clamp((t - spinStart) / spinLength);
    const orbit = tau * spinCount * ease(spinning);
    // Pause the inward motion while the set completes its three revolutions.
    const contactTime = Math.min(contactAt, t - spinLength * spinning);
    const elapsed = Math.max(0, t - impact);
    moveHands(hands, handSize, Math.min(t, impact), contactTime, elapsed);
    if (t < impact) {
      const fade = ease((t - 0.16) / 0.52);
      const pressure = ease((contactTime - 2.3) / 0.16);
      worlds.forEach((world, index) => {
        const position = pose(contactTime, index, portraitSpread, orbit);
        halo(position.x, position.y, radius * 2.2, '#9aff36', fade * (0.43 + 0.28 * pressure));
        ctx.save();
        ctx.translate(position.x, position.y);
        ctx.rotate(t * 0.68 + index * 0.8);
        ctx.globalAlpha = fade * (0.82 + 0.18 * Math.sin(t * 9 + index));
        const glowSize = radius * 2;
        ctx.drawImage(energy, -glowSize, -glowSize, glowSize * 2, glowSize * 2);
        ctx.restore();
        drawDisc(ctx, world, position, radius, fade);
      });
    } else {
      const spread = 1 - Math.exp(-elapsed * 2.9);
      const surge = (0.55 + clamp(elapsed * 9) * 0.85) * Math.exp(-elapsed * 1.44);
      const canopy = ease((elapsed - 0.06) / 0.98);
      const reach = Math.hypot(cw, ch) / unit;
      const veil = 0.74 * canopy * (1 - 0.22 * ease((elapsed - 1.12) / 1.0));
      halo(0, 0.11, reach * (0.49 + canopy * 0.64), '#64b60f', veil);
      // A wide layer keeps the fine-grain cloud behind the title.
      ctx.globalAlpha = canopy * 0.7;
      ctx.drawImage(dust, -reach * 1.38, -reach * 1.12, reach * 2.76, reach * 2.24);
      halo(0, 0, 0.33 + spread * 1.02, '#91c268', Math.exp(-elapsed * 2.6) * 0.43);

      // Fast-moving, backlit dust passes the camera, then thins around the title.
      for (const cloud of clouds) {
        const distance = spread * cloud.speed * 0.9 + elapsed * cloud.speed * 0.15;
        const x = Math.cos(cloud.angle) * distance;
        const y = Math.sin(cloud.angle) * distance * (1.22 + portraitSpread * 0.26) - elapsed * 0.08;
        const size = (0.39 + spread * cloud.scale) * (1 + elapsed * 0.37);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(cloud.angle + elapsed * cloud.spin);
        ctx.globalAlpha = surge * (0.75 + cloud.speed * 0.23);
        ctx.drawImage(dust, -size / 2, -size / 2, size, size);
        ctx.restore();
      }
      for (const p of particles) {
        const r = (1 - Math.exp(-elapsed * p.drag * 3)) * p.speed * p.depth + elapsed * p.speed * 0.15;
        const a = p.angle + elapsed * p.turn * 0.65;
        const x = r * Math.cos(a);
        const y = r * Math.sin(a) + elapsed ** 2 * 0.105;
        const motion = Math.exp(-elapsed * p.drag * 2.8);
        ctx.globalAlpha = Math.exp(-elapsed * (1.18 + p.speed)) * clamp(elapsed * 28);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(x, y, p.size * (0.75 + motion * 1.8), p.size * 0.6, a, 0, tau);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };
}
