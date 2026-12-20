const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const tau = 2 * Math.PI;
export const impactTime = 2460;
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
  surface.addColorStop(0, '#cadfb5');
  surface.addColorStop(0.28, '#91a489');
  surface.addColorStop(0.4, '#b5cba0');
  surface.addColorStop(0.67, '#819579');
  surface.addColorStop(0.82, '#b2c7a3');
  surface.addColorStop(1, '#576952');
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
  const ink = '#172b20';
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
    ctx.strokeStyle = '#b7c5a8';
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
    ctx.strokeStyle = '#b7c5a8';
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

// Cut each face into irregular pieces once so the debris carries the
// original engraving instead of turning into generic particles at impact.
function fracture(sprite, index) {
  const count = 7;
  const center = [95 + (index % 2 ? -15 : 15), 91 + (index > 1 ? -12 : 12)];
  const edges = Array.from({ length: count }, (_, i) => {
    const angle = (i * tau) / count + index * 0.5 + Math.random() * 0.28;
    const bend = angle + (Math.random() - 0.5) * 0.38;
    return {
      angle,
      joint: [center[0] + 33 * Math.cos(bend), center[1] + 33 * Math.sin(bend)],
      tip: [center[0] + 142 * Math.cos(angle), center[1] + 142 * Math.sin(angle)],
    };
  });
  const cracks = new Path2D();
  const pieces = edges.map((edge, i) => {
    const next = edges[(i + 1) % count];
    cracks.moveTo(...center);
    cracks.lineTo(...edge.joint);
    cracks.lineTo(...edge.tip);

    const bitmap = document.createElement('canvas');
    bitmap.width = bitmap.height = 192;
    const ctx = bitmap.getContext('2d');
    const path = new Path2D();
    path.moveTo(...center);
    path.lineTo(...edge.joint);
    path.lineTo(...edge.tip);
    path.lineTo(...next.tip);
    path.lineTo(...next.joint);
    path.closePath();
    ctx.clip(path);
    ctx.drawImage(sprite, 0, 0);
    ctx.strokeStyle = '#d7e2b583';
    ctx.lineWidth = 2;
    ctx.stroke(path);
    return { bitmap, angle: (edge.angle + (i === count - 1 ? next.angle + tau : next.angle)) / 2 };
  });
  return { sprite, cracks, pieces };
}

function pose(t, index, portraitSpread) {
  const arrive = ease((t - 0.2) / 0.96);
  const grip = ease((t - 1.72) / 0.5);
  const snap = ease((t - 2.19) / (impact - 2.19));
  const side = index % 2 ? 1 : -1;
  const angle =
    (-3 * Math.PI) / 4 +
    (quadrants[index] * Math.PI) / 2 +
    0.25 * (1 - arrive) +
    0.052 * Math.sin(t * 1.7 + index) +
    snap * 0.23;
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

function drawDisc(ctx, world, pose, radius, opacity, cracking) {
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
  ctx.drawImage(world.sprite, -96, -96);
  if (cracking > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 78, 0, tau);
    ctx.clip();
    ctx.translate(-96, -96);
    ctx.globalAlpha = cracking;
    ctx.strokeStyle = '#122119';
    ctx.lineWidth = 2.8;
    ctx.stroke(world.cracks);
    ctx.translate(1, 1);
    ctx.strokeStyle = '#deefcb';
    ctx.lineWidth = 0.9;
    ctx.stroke(world.cracks);
    ctx.restore();
  }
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
      pixels.data[index] = 39 + light * 109;
      pixels.data[index + 1] = 55 + light * 126;
      pixels.data[index + 2] = 42 + light * 76;
      pixels.data[index + 3] = 255 * edge * clamp((density - 0.24) * 2.4);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return sprite;
}

// Track the outer rims with the tips of the gauntlets. Both surfaces
// use the same positions and impact clock, including on resize.
function moveHands(hands, size, radius, positions, t, elapsed) {
  const rise = ease((t - 0.37) / 1.36);
  const squeeze = ease((t - 2.19) / (impact - 2.19));
  const retreat = ease((elapsed - 0.17) / 1.1);
  const recoil = (1 - Math.exp(-elapsed * 25)) * Math.exp(-elapsed * 4.2);

  hands.forEach((hand, side) => {
    const sign = side ? 1 : -1;
    const upper = positions[side];
    const lower = positions[side + 2];
    const rim = Math.max(
      sign * upper.x + radius * Math.cos(upper.yaw) * 0.73,
      sign * lower.x + radius * Math.cos(lower.yaw) * 0.73,
    );
    const x = sign * size * (rim + (1 - rise) * 0.14 + 0.06 * recoil + 0.27 * retreat);
    const midpoint = (upper.y + lower.y) * 0.5;
    const y = size * (midpoint + 0.72 * (1 - rise) + 0.024 * (1 - squeeze) + 0.085 * recoil + 0.58 * retreat);
    const angle = -sign * (13 + 15 * squeeze - 13 * recoil - 16 * retreat);
    hand.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}deg)`;
    hand.style.opacity = ease((t - 0.42) / 0.35) * (1 - retreat);
  });
}

export function createCollision(canvas, handStage) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const hands = [...handStage.children];
  let stageSize;
  const worlds = Array.from({ length: 4 }, (_, index) => fracture(emblem(index), index));
  const dust = dustSprite();
  const clouds = Array.from({ length: 20 }, (_, i) => ({
    angle: i * 2.399 + Math.random() * 0.4,
    speed: 0.22 + Math.random() * 0.91,
    scale: 0.44 + Math.random() * 1.1,
    spin: Math.random() - 0.5,
  }));
  const particles = Array.from({ length: 310 }, (_, i) => ({
    angle: Math.random() * tau,
    speed: 0.07 + Math.random() ** 1.7 * 0.87,
    size: 0.001 + Math.random() ** 3 * 0.019,
    drag: 0.7 + Math.random() * 1.9,
    depth: 0.6 + Math.random() * 0.9,
    turn: Math.random() - 0.5,
    color: ['#a9e695', '#6eb66f', '#fff1b9', '#d4f8bd'][i % 4],
  }));
  function halo(x, y, r, color, alpha) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function shockFront(elapsed, reach) {
    const radius = Math.min(reach, 0.1 + elapsed * 1.95);
    ctx.save();
    ctx.rotate(-0.14);
    ctx.scale(1, 0.61);
    ctx.globalCompositeOperation = 'screen';
    const gradient = ctx.createRadialGradient(0, 0, radius * 0.73, 0, 0, radius);
    gradient.addColorStop(0, '#315c2800');
    gradient.addColorStop(0.67, '#7ca65427');
    gradient.addColorStop(0.91, '#d2edada6');
    gradient.addColorStop(1, '#c7efa800');
    ctx.globalAlpha = Math.exp(-elapsed * 7.5) * clamp(elapsed * 20) * 0.42;
    ctx.fillStyle = gradient;
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    ctx.restore();
  }

  function impactFlare(elapsed, width) {
    const extent = width * (0.5 + elapsed * 3.6);
    ctx.save();
    ctx.scale(1, 0.035);
    ctx.globalCompositeOperation = 'screen';
    halo(0, 0, extent, '#baf59f', Math.exp(-elapsed * 14) * 0.45);
    ctx.restore();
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
    if (stageSize !== size) {
      stageSize = size;
      handStage.style.setProperty('--stage', `${size}px`);
    }
    const unit = size * ratio;
    ctx.setTransform(unit, 0, 0, unit, cw / 2, ch * 0.48);
    ctx.clearRect(-cw / unit, -ch / unit, (2 * cw) / unit, (2 * ch) / unit);
    const portraitSpread = 1.1 + 1.15 * clamp((h / w - 1) / 0.9);
    const radius = 0.113;
    const contactTime = Math.min(t, impact);
    const positions = worlds.map((_, index) => pose(contactTime, index, portraitSpread));
    const elapsed = Math.max(0, t - impact);
    moveHands(hands, size, radius, positions, contactTime, elapsed);
    if (t < impact) {
      const fade = ease((t - 0.16) / 0.52);
      const cracking = ease((t - 2.3) / 0.14);
      worlds.forEach((world, index) => {
        const position = positions[index];
        halo(position.x, position.y, radius * 1.82, '#8cc474', fade * (0.19 + 0.33 * cracking));
        drawDisc(ctx, world, position, radius, fade, cracking);
      });
      if (cracking > 0) halo(0, 0, 0.2, '#c6eabd', cracking * 0.42);
    } else {
      const spread = 1 - Math.exp(-elapsed * 2.9);
      const surge = clamp(elapsed * 11) * Math.exp(-elapsed * 2.5);
      halo(0, 0, 0.33 + spread * 1.02, '#9ac98b', Math.exp(-elapsed * 2) * 0.68);

      // Fast-moving, backlit dust passes the camera, then thins around the title.
      for (const cloud of clouds) {
        const distance = spread * cloud.speed * 0.8 + elapsed * cloud.speed * 0.19;
        const x = Math.cos(cloud.angle) * distance;
        const y = Math.sin(cloud.angle) * distance * (1.22 + portraitSpread * 0.26) - elapsed * 0.08;
        const size = (0.25 + spread * cloud.scale) * (1 + elapsed * 0.25);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(cloud.angle + elapsed * cloud.spin);
        ctx.globalAlpha = surge * (0.75 + cloud.speed * 0.23);
        ctx.drawImage(dust, -size / 2, -size / 2, size, size);
        ctx.restore();
      }
      for (const [index, world] of worlds.entries()) {
        const start = positions[index];
        world.pieces.forEach(({ bitmap, angle }, order) => {
          const speed = 0.32 + order * 0.12;
          const drift = speed * (1 - Math.exp(-elapsed * 2.4));
          const turn = elapsed * (order % 2 ? 3.5 : -2.7);
          ctx.save();
          ctx.globalAlpha = clamp(1 - elapsed * 0.86);
          ctx.translate(
            start.x + Math.cos(angle) * drift,
            start.y + Math.sin(angle) * drift + 0.37 * elapsed ** 2,
          );
          ctx.rotate(start.tilt + turn);
          const spin = Math.max(0.12, Math.abs(Math.cos(start.yaw + turn * 1.4)));
          ctx.scale((radius * spin) / 80, (radius * Math.cos(start.pitch)) / 80);
          ctx.drawImage(bitmap, -96, -96);
          ctx.restore();
        });
      }
      // Keep the flash concentrated at the point of impact.
      halo(0, 0, 0.13 + spread * 0.43, '#f3ffd6', Math.exp(-elapsed * 8) * 0.96);
      if (elapsed < 0.62) {
        shockFront(elapsed, Math.max(cw, ch) / unit);
        impactFlare(elapsed, cw / unit);
      }
      for (const p of particles) {
        const r = (1 - Math.exp(-elapsed * p.drag * 3)) * p.speed * p.depth + elapsed * p.speed * 0.15;
        const a = p.angle + elapsed * p.turn * 0.65;
        const x = r * Math.cos(a);
        const y = r * Math.sin(a) + elapsed ** 2 * 0.105;
        const motion = Math.exp(-elapsed * p.drag * 2.8);
        ctx.globalAlpha = Math.exp(-elapsed * (1.18 + p.speed)) * clamp(elapsed * 28);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + elapsed * p.turn);
        if (p.size > 0.011) {
          ctx.beginPath();
          ctx.moveTo(p.size * (1 + motion * 3), 0);
          ctx.lineTo(0, p.size * 0.63);
          ctx.lineTo(-p.size * 0.63, -p.size * 0.3);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(0, 0, p.size * (1.1 + motion * 7), p.size * 0.6);
        }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  };
}
