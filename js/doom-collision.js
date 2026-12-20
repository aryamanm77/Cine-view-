// Bake the surface lighting and terrain once. The animation only draws sprites.
const palette = [
  [
    [13, 22, 34],
    [110, 228, 255],
  ],
  [
    [34, 13, 22],
    [255, 132, 76],
  ],
  [
    [21, 13, 35],
    [197, 145, 250],
  ],
  [
    [10, 27, 17],
    [156, 243, 125],
  ],
];
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const tau = 2 * Math.PI;
const impact = 2.46;

function planet([dark, light], index) {
  const size = 160;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext('2d');
  const pixels = ctx.createImageData(size, size);
  const field = new Float32Array(1024).map(() => Math.random());
  const sample = (x, y) => {
    const a = Math.floor(x),
      b = Math.floor(y);
    const u = ease(x - a),
      v = ease(y - b);
    const at = (i, j) => field[(i & 31) + (j & 31) * 32];
    return (
      (at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v) + (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v
    );
  };
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px + 0.5 - size / 2) / 76;
      const y = (py + 0.5 - size / 2) / 76;
      const r = Math.hypot(x, y);
      if (r >= 1) continue;
      const z = Math.sqrt(1 - r * r);
      const u = Math.atan2(x, z) * 3.4 + 13;
      const v = Math.asin(y) * 4 + 14;
      const warp = sample(u, v) * 3.1;
      const terrain =
        sample(u + warp, v - warp) * 0.55 + sample(u * 3, v * 3) * 0.29 + sample(u * 9, v * 9) * 0.16;
      const band = index === 1 ? Math.sin((v + warp * 0.3 - x * 2) * 5) * 0.13 : 0;
      const lit = clamp(z * 0.77 - x * 0.37 - y * 0.47);
      const texture = clamp((terrain + band - 0.29) * 1.7) ** 1.7;
      const rim = Math.pow(r, 16) * (0.2 + lit * 0.65);
      const glint = Math.pow(lit, 14) * 0.18;
      const shade = texture * (lit * 0.88 + 0.12) + rim + glint;
      const p = (px + py * size) * 4;
      for (let c = 0; c < 3; c++) pixels.data[p + c] = dark[c] * (0.42 + lit) + light[c] * shade;
      pixels.data[p + 3] = 255 * clamp((1 - r) * 76);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return sprite;
}

export function createCollision(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const worlds = palette.map(planet);
  const particles = Array.from({ length: 310 }, (_, i) => ({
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
          (i * Math.PI) / 2 +
          0.52 * (1 - arrive) +
          0.12 * Math.sin(t * 1.6) +
          crush * 0.28;
        const distance = (0.27 + 0.21 * (1 - arrive)) * (1 - 0.9 * crush);
        const x = Math.cos(angle) * distance,
          y = Math.sin(angle) * distance;
        const r = (0.124 - i * 0.003) * (1 - 0.46 * crush ** 3);
        halo(x, y, r * 1.85, `rgb(${palette[i][1].join(' ')})`, fade * (0.29 + 0.36 * crush));
        ctx.globalAlpha = fade;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.15 * Math.cos(t * 0.9 + i));
        ctx.drawImage(worlds[i], -r, -r, 2 * r, 2 * r);
        ctx.restore();
      }
      if (crush > 0.4) halo(0, 0, 0.35, '#c9ff89', 0.66 * crush ** 3);
    } else {
      const elapsed = t - impact;
      const spread = 1 - Math.exp(-elapsed * 2.7);
      halo(0, 0, 0.23 + spread * 0.9, '#90ed57', Math.exp(-elapsed * 2.6) * 0.83);
      halo(0, 0, 0.1 + spread * 0.55, '#f2ffd4', Math.exp(-elapsed * 8) * 0.89);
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
