const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const tau = 2 * Math.PI;
const impact = 2.46;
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

export function createCollision(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const worlds = Array.from({ length: 4 }, (_, index) => emblem(index));
  const particles = Array.from({ length: 480 }, (_, i) => ({
    angle: Math.random() * tau,
    speed: 0.07 + Math.random() ** 1.7 * 0.87,
    size: 0.001 + Math.random() ** 2 * 0.011,
    turn: Math.random() - 0.5,
    color: ['#b0ff9b', '#49d074', '#e8ffd1', '#8eedd5'][i % 4],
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
    const unit = Math.min(w, h * 0.91, 680) * ratio;
    ctx.setTransform(unit, 0, 0, unit, cw / 2, ch * 0.48);
    ctx.clearRect(-cw / unit, -ch / unit, (2 * cw) / unit, (2 * ch) / unit);
    const portraitSpread = 1.1 + 1.15 * clamp((h / w - 1) / 0.9);
    const crush = ease((t - 1.85) / (impact - 1.85));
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
        const r = 0.111 * (1 - 0.46 * crush ** 3);
        halo(x, y, r * 2.28, '#a0fa43', fade * (0.82 + 0.18 * crush));
        halo(x, y, r * 1.51, '#e4ffa5', fade * 0.86);
        ctx.globalAlpha = fade * (0.84 + 0.16 * Math.sin(t * 16 + i));
        corona(ctx, x, y, r, t, i);
        ctx.globalAlpha = fade;
        ctx.drawImage(worlds[i], x - r * 1.2, y - r * 1.2, 2.4 * r, 2.4 * r);
      }
      if (crush > 0.4) halo(0, 0, 0.35, '#c9ff89', 0.66 * crush ** 3);
    } else {
      const elapsed = t - impact;
      const spread = 1 - Math.exp(-elapsed * 2.7);
      halo(0, 0, 0.23 + spread * 0.9, '#90ed57', Math.exp(-elapsed * 2.6) * 0.83);
      halo(0, 0, 0.1 + spread * 0.55, '#f2ffd4', Math.exp(-elapsed * 8) * 0.89);
      for (let i = 0; i < 15; i++) {
        const angle = i * 2.4;
        const radius = spread * (0.14 + (i % 6) * 0.07);
        const x = radius * Math.cos(angle);
        const y = radius * Math.sin(angle) * 1.55;
        halo(
          x,
          y,
          0.13 + spread * (0.2 + (i % 3) * 0.09),
          '#6ed21a',
          clamp(elapsed * 13) * Math.exp(-elapsed * 2.2) * 0.45,
        );
      }
      ctx.globalAlpha = Math.exp(-elapsed * 5) * 0.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.08 + spread * 0.65, 0.06 + spread * 0.48, 0.13, 0, tau);
      ctx.strokeStyle = '#c5ffa2';
      ctx.lineWidth = 0.004;
      ctx.stroke();
      for (const p of particles) {
        const r = 0.06 + spread * p.speed + elapsed * p.speed * 0.17;
        const a = p.angle + elapsed * p.turn;
        const x = r * Math.cos(a),
          y = r * Math.sin(a) + elapsed ** 2 * 0.045;
        ctx.globalAlpha = Math.exp(-elapsed * (0.9 + p.speed)) * clamp(elapsed * 25);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + elapsed * p.turn);
        ctx.fillRect(0, 0, p.size * (1.3 + Math.exp(-elapsed * 7) * 6), p.size * 0.65);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  };
}
