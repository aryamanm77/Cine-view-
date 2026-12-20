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
  const surface = ctx.createRadialGradient(-0.22, -0.27, 0.01, 0, 0, 1);
  surface.addColorStop(0, '#f6ffdb');
  surface.addColorStop(0.68, '#d6ff9f');
  surface.addColorStop(1, '#9fe85f');
  ctx.fillStyle = surface;
  ctx.beginPath();
  ctx.arc(0, 0, 0.97, 0, tau);
  ctx.fill();
  ctx.fillStyle = ctx.strokeStyle = '#203f11';
  ctx.lineWidth = 0.078;
  ctx.beginPath();
  ctx.arc(0, 0, 0.61, 0, tau);
  ctx.stroke();
  if (index === 0) {
    // Avengers A with its rightward arrow cut into the crossbar.
    ctx.fill(
      new Path2D(
        'M-.65 .67 L.06 -.78 H.26 L.42 .42 H.14 L.09 .16 H-.15 L-.41 .67 Z M-.02 -.03 H.06 L.03 -.32 Z M-.17 .01 H.23 V-.12 L.46 .12 .24 .35 V.23 H-.27 Z',
      ),
      'evenodd',
    );
  } else if (index === 1) {
    ctx.lineWidth = 0.126;
    ctx.lineJoin = 'round';
    ctx.stroke(new Path2D('M.20 .62 V-.54 L-.45 .23 H.55'));
  } else if (index === 2) {
    ctx.lineWidth = 0.24;
    ctx.stroke(new Path2D('M-.43 -.43 L.43 .43 M.43 -.43 L-.43 .43'));
  } else {
    ctx.lineWidth = 0.055;
    ctx.lineJoin = 'round';
    ctx.stroke(
      new Path2D(
        'M0 -.53 L.24 -.49 .39 -.57 .45 -.29 .53 -.08 .46 .27 .26 .48 0 .56 -.26 .48 -.46 .27 -.53 -.08 -.45 -.29 -.39 -.57 -.24 -.49 Z M-.32 -.31 L-.23 -.07 0 .07 .23 -.07 .32 -.31 M-.42 .02 L-.22 .11 -.12 .27 -.33 .20 Z M.42 .02 L.22 .11 .12 .27 .33 .20 Z M-.26 .46 L-.12 .30 0 .36 .12 .30 .26 .46',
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
  ctx.beginPath();
  for (let i = 0; i < 34; i++) {
    const angle = (i * tau) / 34 + t * 0.36 + offset;
    const flicker = Math.sin(i * 4.19 + offset + t * 15);
    const jagged = i % 2 ? 1.04 : 1.44 + 0.24 * flicker;
    const radius = r * jagged;
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#8af038';
  ctx.lineWidth = r * 0.057;
  ctx.stroke();
  ctx.fillStyle = '#69db2739';
  ctx.fill();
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
        const distance = (0.305 + 0.13 * (1 - arrive)) * (1 - 0.92 * crush);
        const x = Math.cos(angle) * distance,
          y = Math.sin(angle) * distance * 1.19;
        const r = 0.117 * (1 - 0.46 * crush ** 3);
        halo(x, y, r * 2.12, '#acff63', fade * (0.75 + 0.25 * crush));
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
