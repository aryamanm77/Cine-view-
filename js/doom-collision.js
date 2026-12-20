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
  const surface = ctx.createRadialGradient(-0.17, -0.24, 0.03, 0, 0, 1);
  surface.addColorStop(0, '#f1ffce');
  surface.addColorStop(0.75, '#ddffa6');
  surface.addColorStop(0.96, '#c5f985');
  surface.addColorStop(1, '#b6f274');
  ctx.fillStyle = surface;
  ctx.beginPath();
  ctx.arc(0, 0, 0.98, 0, tau);
  ctx.fill();
  const ink = '#2c4d0b';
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
    ctx.strokeStyle = '#ddffa6';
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
    ctx.strokeStyle = '#ddffa6';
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

function corona(ctx, x, y, r, t, offset) {
  // Each bolt has a sharp point and a bent shoulder, so the outline
  // reads as lightning instead of evenly spaced teeth.
  for (const layer of [0, 1]) {
    ctx.beginPath();
    for (let i = 0; i < 13; i++) {
      const start = (i * tau) / 13 + t * (layer ? -0.1 : 0.15) + offset + layer * 0.23;
      const flicker = Math.sin(i * 4.19 + offset + t * 10);
      const points = [
        [0, 1.37],
        [0.34, 1.28],
        [0.49, 1.66 + 0.25 * flicker],
        [0.72, 1.36],
      ];
      for (const [phase, radius] of points) {
        const angle = start + (phase * tau) / 13;
        const reach = r * radius * (layer ? 0.9 : 1);
        ctx.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
      }
    }
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = layer ? '#abfa4da6' : '#75d527a0';
    ctx.lineWidth = r * (layer ? 0.046 : 0.083);
    ctx.stroke();
    if (!layer) {
      ctx.fillStyle = '#75d8333a';
      ctx.fill();
    }
  }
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
      pixels.data[index] = 45 + light * 132;
      pixels.data[index + 1] = 78 + light * 164;
      pixels.data[index + 2] = 30 + light * 53;
      pixels.data[index + 3] = 255 * edge * clamp((density - 0.24) * 2.4);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return sprite;
}

export function createCollision(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const worlds = Array.from({ length: 4 }, (_, index) => emblem(index));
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
    ctx.globalAlpha = Math.exp(-elapsed * 4.6) * clamp(elapsed * 29);
    ctx.fillStyle = gradient;
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    ctx.restore();
  }

  function impactFlare(elapsed, width) {
    const extent = width * (0.5 + elapsed * 3.6);
    ctx.save();
    ctx.scale(1, 0.035);
    ctx.globalCompositeOperation = 'screen';
    halo(0, 0, extent, '#baf59f', Math.exp(-elapsed * 12) * 0.92);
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
    const unit = Math.min(w, h * 0.91, 680) * ratio;
    ctx.setTransform(unit, 0, 0, unit, cw / 2, ch * 0.48);
    ctx.clearRect(-cw / unit, -ch / unit, (2 * cw) / unit, (2 * ch) / unit);
    const portraitSpread = 1.1 + 1.15 * clamp((h / w - 1) / 0.9);
    // Resistance builds before the final snap. Keep the symbols readable
    // until contact, then flatten them along the direction of compression.
    const grip = ease((t - 1.77) / 0.49);
    const hit = ease((t - 2.21) / (impact - 2.21));
    const crush = 0.52 * grip + 0.48 * hit;
    if (t < impact) {
      const fade = ease((t - 0.2) / 0.48);
      const arrive = ease((t - 0.18) / 0.96);
      for (let i = 0; i < 4; i++) {
        const angle =
          (-3 * Math.PI) / 4 +
          (quadrants[i] * Math.PI) / 2 +
          0.52 * (1 - arrive) +
          0.12 * Math.sin(t * 1.6) +
          crush * 0.28;
        const distance = (0.344 + 0.065 * (1 - arrive)) * (1 - 0.92 * crush);
        const x = Math.cos(angle) * distance,
          y = Math.sin(angle) * distance * portraitSpread;
        const r = 0.111 * (1 - 0.49 * hit);
        halo(x, y, r * 2.28, '#a0fa43', fade * (0.82 + 0.18 * crush));
        halo(x, y, r * 1.51, '#e4ffa5', fade * 0.86);
        ctx.globalAlpha = fade * (0.84 + 0.16 * Math.sin(t * 16 + i));
        corona(ctx, x, y, r, t, i);
        ctx.globalAlpha = fade;
        const squeeze = 1 - 0.56 * hit;
        ctx.drawImage(worlds[i], x - r * 1.2 * squeeze, y - r * 1.2, 2.4 * r * squeeze, 2.4 * r);
      }
      if (crush > 0.4) {
        halo(0, 0, 0.33, '#c9ff89', 0.5 * crush ** 3);
        // Short discharge between the four rims while the gauntlets close.
        ctx.globalAlpha = hit * 0.64;
        ctx.strokeStyle = '#edffca';
        ctx.lineWidth = 0.003;
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate((i * tau) / 4 + t * 0.9);
          const edge = 0.14 * (1 - hit) + 0.035;
          ctx.beginPath();
          ctx.moveTo(-edge, 0.03);
          ctx.lineTo(-edge * 0.42, -0.017 * Math.sin(i + t * 34));
          ctx.lineTo(-edge * 0.24, 0.012);
          ctx.lineTo(0, 0);
          ctx.stroke();
          ctx.restore();
        }
      }
    } else {
      const elapsed = t - impact;
      const spread = 1 - Math.exp(-elapsed * 2.9);
      const surge = clamp(elapsed * 11) * Math.exp(-elapsed * 2.5);
      halo(0, 0, 0.33 + spread * 1.02, '#9ed74a', Math.exp(-elapsed * 2) * 0.68);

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
      // Keep the flash concentrated at the point of impact.
      halo(0, 0, 0.13 + spread * 0.43, '#f3ffd6', Math.exp(-elapsed * 8) * 0.96);
      if (elapsed < 0.88) {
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
