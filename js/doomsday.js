import '../css/doomsday.css';
import { icon, icons } from './ui.js';

const turn = Math.PI * 2;
const impact = 4.15;
const end = 7.4;
const clamp = (x) => Math.max(0, Math.min(1, x));
function smooth(x) {
  const v = clamp(x);
  return v * v * (3 - 2 * v);
}

// Cache the soft, detailed parts once per viewing. Only positions, scale and
// opacity need to change during playback.
function sprite(size, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 2, size / 2);
  paint(ctx);
  return canvas;
}

function glow(ctx, x, y, radius, stops) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  stops.forEach(([at, colour]) => gradient.addColorStop(at, colour));
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function ring(ctx, radius, colour, width, start = 0, arc = turn) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(0, 0, radius, start, start + arc);
  ctx.stroke();
}

function mist() {
  const cloud = sprite(256, (ctx) => {
    // Combine octaves of soft noise to give the dust an uneven edge.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let size = 4; size <= 128; size *= 2) {
      const grain = document.createElement('canvas');
      grain.width = grain.height = size;
      const brush = grain.getContext('2d');
      const field = brush.createImageData(size, size);
      for (let k = 3; k < field.data.length; k += 4) field.data[k] = 255 * Math.random();
      brush.putImageData(field, 0, 0);
      ctx.globalAlpha = 0.58 * Math.pow(4 / size, 0.32);
      ctx.drawImage(grain, 0, 0, 256, 256);
    }
    ctx.globalAlpha = 1;
    const image = ctx.getImageData(0, 0, 256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const falloff = clamp(1 - Math.hypot((i % 256) - 128, (i >> 8) - 128) / 128);
      const density = clamp((image.data[i * 4 + 3] - 107) / 114);
      image.data.set([34, 212, 127, 255 * density ** 3 * falloff], i * 4);
    }
    ctx.putImageData(image, 0, 0);
  });
  return cloud;
}

function crystal(hue, sides) {
  return sprite(384, (ctx) => {
    const tone = (light, alpha = 1) => 'hsla(' + hue + ', 88%, ' + light + '%, ' + alpha + ')';
    glow(ctx, 0, 0, 1, [
      [0, tone(53)],
      [0.42, tone(40, 0.7)],
      [0.62, tone(42, 0.15)],
      [1, tone(35, 0)],
    ]);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 0.55, 0, turn);
    ctx.clip();
    glow(ctx, 0, 0, 0.56, [
      [0, tone(37)],
      [0.52, tone(21)],
      [0.8, tone(6)],
      [0.94, tone(35)],
      [1, tone(89)],
    ]);
    glow(ctx, -0.16, -0.34, 0.48, [
      [0, '#ffffffad'],
      [0.6, tone(60, 0.18)],
      [1, tone(60, 0)],
    ]);
    glow(ctx, 0.17, 0.48, 0.38, [
      [0, tone(83)],
      [1, tone(60, 0)],
    ]);
    ctx.restore();
    ring(ctx, 0.54, tone(86), 0.012);
    ring(ctx, 0.483, '#f9ffea99', 0.02, 3.7, 0.95);
    ring(ctx, 0.47, '#ffffffcc', 0.036, 4, 0.19);
    ring(ctx, 0.32, '#e4fffb66', 0.007);
    // Each sphere carries its own geometric seal.
    ctx.strokeStyle = '#f7fff5';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 0.023;
    for (let n = 0; n < 2; n++) {
      ctx.beginPath();
      for (let k = 0; k < sides; k++) {
        const a = (turn * k) / sides;
        ctx.lineTo(0.29 * Math.sin(a), -0.29 * Math.cos(a));
      }
      ctx.closePath();
      ctx.stroke();
      ctx.rotate(Math.PI / sides);
      ctx.scale(0.69, 0.69);
    }
    glow(ctx, 0, 0, 0.16, [
      [0, '#fff'],
      [1, tone(65, 0)],
    ]);
  });
}

function makeScene(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;
  // Composite the broad fog at low resolution. Only the crisp foreground
  // needs to cover the full high-DPI buffer.
  const layer = document.createElement('canvas');
  const fog = layer.getContext('2d', { alpha: false });
  if (!fog) return null;
  const cloud = mist();
  const jewels = [172, 208, 44, 142].map((h, i) => crystal(h, i + 3));
  const dust = Array.from({ length: canvas.clientWidth < 700 ? 800 : 1500 }, () => ({
    x: Math.random() - 0.5,
    y: Math.random() - 0.5,
    angle: Math.random() * turn,
    speed: 0.12 + Math.random() ** 2 * 1.5,
    size: 0.5 + Math.random() ** 3 * 2.4,
    phase: Math.random() * turn,
  }));
  const flare = sprite(256, (ctx) =>
    glow(ctx, 0, 0, 1, [
      [0, '#fcfff3'],
      [0.065, '#b0ffce'],
      [0.17, '#39ef8cbb'],
      [0.42, '#00c77842'],
      [1, '#00884c00'],
    ]),
  );
  let width, height, unit, ratio;
  function resize() {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    unit = Math.min(width, height * 0.91, 1150);
    ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2200000 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const scale = Math.min(0.7, 480 / Math.max(width, height));
    layer.width = Math.ceil(width * scale);
    layer.height = Math.ceil(height * scale);
    fog.setTransform(scale, 0, 0, scale, layer.width / 2, layer.height * 0.48);
  }
  function stamp(image, x, y, r, opacity, stretch = 1, context = ctx) {
    context.globalAlpha = clamp(opacity);
    context.drawImage(image, x - r, y - r * stretch, 2 * r, 2 * r * stretch);
    context.globalAlpha = 1;
  }

  function countdown(time) {
    const beat = time % 1;
    const fade = smooth(time * 5) * (1 - smooth((time - 2.8) / 0.44));
    if (!fade) return;
    ctx.save();
    ctx.globalAlpha = fade;
    const r = unit * 0.235;
    ring(ctx, r, '#76ffcc56', 1);
    ring(ctx, r * 0.93, '#67ffc733', 1);
    ring(ctx, r, '#dcffe8', 2, -Math.PI / 2, turn * (1 - beat));
    ring(ctx, r * (1 + beat * 0.38), 'rgba(164,255,218,' + (1 - beat) * 0.5 + ')', 1);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i % 5 === 0 ? '#d2ffeb' : '#6fe7b386';
      ctx.fillRect(-0.6, r * 1.04, 1.2, r * (i % 5 === 0 ? 0.085 : 0.025));
      ctx.rotate(turn / 60);
    }
    const text = String(Math.max(1, 3 - Math.floor(time)));
    const size = unit * (0.29 + 0.026 * (1 - beat) ** 4);
    ctx.font = '600 ' + size + 'px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    const bounds = ctx.measureText(text);
    const gradient = ctx.createLinearGradient(0, -size * 0.36, 0, size * 0.36);
    ['#8ed3ae', '#ffffff', '#ceffdf', '#65a684', '#c7ffce'].forEach((c, i) =>
      gradient.addColorStop(i / 4, c),
    );
    ctx.fillStyle = gradient;
    ctx.shadowColor = '#50ff9a';
    ctx.shadowBlur = 14;
    ctx.fillText(text, 0, (bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent) / 2);
    ctx.restore();
  }

  function orbit(time) {
    const collapse = clamp((time - 3.06) / (impact - 3.06));
    const distance = unit * (0.366 + 0.03 * Math.sin(collapse * Math.PI)) * (1 - collapse ** 3);
    const angle = Math.PI / 4 + time * 0.4 + collapse ** 2 * 2.3;
    for (let i = 0; i < 4; i++) {
      const a = angle + (i * turn) / 4;
      const x = Math.cos(a) * distance,
        y = Math.sin(a) * distance;
      const r = unit * 0.132 * smooth(time * 3 + 0.2) * (1 - 0.74 * collapse ** 10);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 1; k <= 14; k++) {
        const offset = k * (0.028 + collapse * 0.035);
        stamp(
          flare,
          distance * Math.cos(a - offset),
          distance * Math.sin(a - offset),
          r * (1 - k / 16),
          0.055 * (1 - k / 15),
        );
      }
      ctx.restore();
      stamp(jewels[i], x, y, r, 1);
    }
    stamp(flare, 0, 0, unit * 0.49, collapse ** 6);
  }

  function draw(time) {
    const elapsed = time - impact;
    const blast = Math.max(0, elapsed);
    const spread = 1 - Math.exp(-blast * 2.2);
    const burst = elapsed >= 0 ? Math.exp(-blast * 3.3) : 0;
    const reach = Math.max(width, height);
    ctx.setTransform(ratio, 0, 0, ratio, (width * ratio) / 2, height * ratio * 0.48);
    fog.globalCompositeOperation = 'source-over';
    fog.fillStyle = '#010604';
    fog.fillRect(-width, -height, width * 2, height * 2);
    fog.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const a = (i * turn) / 14 + time * 0.046;
      const r = unit * (0.42 + 0.11 * Math.sin(time * 0.58 + i * 9));
      stamp(
        cloud,
        Math.cos(a) * r,
        Math.sin(a) * r,
        unit * (0.58 + 0.15 * Math.cos(i)),
        0.21 + 0.06 * spread,
        1,
        fog,
      );
      if (elapsed >= 0) {
        const d = spread * (0.25 + (0.32 * (i % 4)) / 3) * unit;
        stamp(cloud, Math.cos(a) * d, Math.sin(a) * d, d * 1.5 + unit * 0.14, 0.84 - 0.73 * spread, 1, fog);
      }
    }
    ctx.drawImage(layer, -width / 2, -height * 0.48, width, height);
    ctx.globalCompositeOperation = 'lighter';
    for (const star of dust) {
      const { x, y, angle, speed, size, phase } = star;
      ctx.fillStyle = '#96eabf';
      ctx.globalAlpha = 0.12 + 0.32 * (1 + Math.sin(time * 1.7 + phase)) * 0.5;
      ctx.fillRect(x * width + Math.sin(time + phase) * 6, y * height - time * 2, size * 0.56, size * 0.56);
      if (elapsed < 0) continue;
      const radius = (spread * unit + blast * unit * 0.055) * speed;
      const a = angle + 0.1 * spread * Math.cos(phase);
      const px = radius * Math.cos(a),
        py = radius * Math.sin(a);
      ctx.globalAlpha = clamp((0.3 + speed) * (0.95 - 0.65 * spread));
      ctx.fillStyle = size > 2 ? '#efffba' : '#40ffa5';
      ctx.fillRect(px, py, size, size);
      if (burst > 0.09) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px * (1 - 0.22 * burst), py * (1 - 0.22 * burst));
        ctx.strokeStyle = '#90ffb8';
        ctx.lineWidth = size * 0.47;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (elapsed >= 0) {
      stamp(flare, 0, 0, reach * 0.88, burst);
      stamp(flare, 0, 0, reach, 0.06 + 0.65 * burst, 0.025);
      if (spread < 0.98) ring(ctx, reach * spread * 0.69, 'rgba(113,255,175,' + burst + ')', 2);
    } else {
      stamp(flare, 0, 0, unit * 0.53, 0.16);
    }
    ctx.globalCompositeOperation = 'source-over';
    if (elapsed < 0) {
      countdown(time);
      orbit(time);
    }
  }
  resize();
  return { draw, resize };
}

export function playEffect(showtimes) {
  const dialog = document.createElement('dialog');
  dialog.className = 'doom-effect';
  dialog.setAttribute('aria-label', 'Doomsday countdown');
  dialog.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="doom-controls">
      <button type="button" data-skip>Skip</button>
      <button type="button" class="icon-button" data-close autofocus aria-label="Close effect">${icon('x')}</button>
    </div>
    <h2 hidden class="doom-reveal"><span>DOOMSDAY</span> <small>IS HERE</small></h2>
    <div class="doom-actions" hidden>
      <button type="button" data-replay>Replay</button>
      <a class="button" data-shows>Showtimes ${icon('arrow-right')}</a>
    </div>
    <p class="sr-only" role="status">Four glowing orbs converge as the countdown ends.</p>`;
  const canvas = dialog.querySelector('canvas');
  const reveal = dialog.querySelector('h2');
  const actions = dialog.querySelector('.doom-actions');
  const skip = dialog.querySelector('[data-skip]');
  const close = dialog.querySelector('[data-close]');
  const replay = dialog.querySelector('[data-replay]');
  const status = dialog.querySelector('[role=status]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  dialog.querySelector('[data-shows]').href = showtimes;
  document.body.append(dialog);
  icons(dialog);
  dialog.showModal();

  let scene;
  try {
    scene = makeScene(canvas);
  } catch {
    // The title and showtime link remain usable if graphics allocation fails.
    canvas.hidden = true;
  }
  let dismissTimer;
  let frame,
    previous,
    elapsed = 0;
  function paint() {
    scene?.draw(elapsed);
    const progress = smooth((elapsed - impact - 0.25) / 0.95);
    reveal.hidden = progress === 0;
    reveal.style.opacity = progress;
    reveal.style.transform = 'translate(-50%,-50%) scale(' + (1.24 - 0.24 * progress) + ')';
  }
  // Return to the poster automatically, but keep the actions available
  // while someone is using them with a pointer or keyboard.
  function cancelDismiss() {
    clearTimeout(dismissTimer);
  }
  function scheduleDismiss() {
    cancelDismiss();
    if (elapsed === end && !document.hidden && !actions.matches(':focus-within, :hover')) {
      dismissTimer = setTimeout(() => dialog.close(), 2600);
    }
  }
  function finish() {
    cancelAnimationFrame(frame);
    elapsed = end;
    paint();
    if (document.activeElement === skip) close.focus();
    skip.hidden = true;
    actions.hidden = false;
    status.textContent = 'Doomsday is here';
    scheduleDismiss();
  }
  function tick(now) {
    if (!dialog.open || document.hidden) return;
    if (previous != null) elapsed += (now - previous) / 1000;
    previous = now;
    if (elapsed >= end) return finish();
    paint();
    frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelDismiss();
    cancelAnimationFrame(frame);
    previous = null;
    elapsed = 0;
    close.focus();
    actions.hidden = true;
    skip.hidden = false;
    replay.textContent = 'Replay';
    status.textContent = 'Counting down to Doomsday';
    tick(performance.now());
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  actions.addEventListener('focusin', cancelDismiss);
  actions.addEventListener('focusout', scheduleDismiss);
  actions.addEventListener('pointerenter', cancelDismiss);
  actions.addEventListener('pointerleave', scheduleDismiss);
  window.addEventListener('pagehide', () => dialog.close(), options);
  document.addEventListener(
    'visibilitychange',
    () => {
      cancelAnimationFrame(frame);
      previous = null;
      scheduleDismiss();
      if (!document.hidden && elapsed < end) frame = requestAnimationFrame(tick);
    },
    options,
  );
  reduce.addEventListener(
    'change',
    () => {
      if (reduce.matches) finish();
    },
    options,
  );
  const resize = new ResizeObserver(() => {
    if (!dialog.open) return;
    scene?.resize();
    paint();
  });
  resize.observe(dialog);
  dialog.querySelector('[data-shows]').addEventListener('click', () => dialog.close());
  close.onclick = () => dialog.close();
  skip.onclick = finish;
  replay.onclick = play;
  dialog.addEventListener(
    'close',
    () => {
      cancelDismiss();
      events.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.width = canvas.height = 0;
      dialog.remove();
    },
    { once: true },
  );
  if (!scene || reduce.matches) {
    replay.hidden = !scene;
    replay.textContent = 'Play animation';
    finish();
  } else play();
}
