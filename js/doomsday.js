import '../css/doomsday.css';
import wordmark from '../assets/effects/doomsday-wordmark.svg?url';
import { icon, icons } from './ui.js';
import { createCollision, impactTime } from './doom-collision.js';

const duration = impactTime + 2400;
const titleTime = impactTime + 1520;

export function playEffect() {
  const dialog = document.createElement('dialog');
  dialog.className = 'doom-effect';
  dialog.setAttribute('aria-label', 'Doomsday animation');
  dialog.innerHTML = `
    <div class="doom-wash" aria-hidden="true"></div>
    <div class="doom-energy" aria-hidden="true"></div>
    <div class="doom-hands" aria-hidden="true"><i class="doom-hand"></i><i class="doom-hand"></i></div>
    <canvas class="doom-collision" aria-hidden="true"></canvas>
    <div class="doom-title-shade" aria-hidden="true"></div>
    <div class="doom-controls">
      <button type="button" data-skip>Skip</button>
      <button type="button" class="icon-button" data-close autofocus aria-label="Close effect">${icon('x')}</button>
    </div>
    <h2 hidden class="doom-reveal"><span class="sr-only">DOOMSDAY</span><img class="doom-wordmark" src="${wordmark}" alt="" /> <small>IS HERE</small></h2>
    <p class="sr-only" role="status"></p>`;
  const canvas = dialog.querySelector('canvas');
  const reveal = dialog.querySelector('h2');
  const skip = dialog.querySelector('[data-skip]');
  const close = dialog.querySelector('[data-close]');
  const status = dialog.querySelector('[role=status]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.body.append(dialog);
  icons(dialog);
  dialog.showModal();

  const handStage = dialog.querySelector('.doom-hands');
  let timeline;
  let draw;
  let dismissTimer, frame;
  function render() {
    if (!dialog.open || document.hidden || !timeline) return;
    const time = Number(timeline.currentTime) || 0;
    draw(time);
    if (time >= titleTime) showTitle();
    frame = requestAnimationFrame(render);
  }
  function clearIntro() {
    cancelAnimationFrame(frame);
    timeline?.cancel();
    timeline = null;
  }
  // Give the title a short hold before returning to the homepage.
  function cancelDismiss() {
    clearTimeout(dismissTimer);
  }
  function scheduleDismiss() {
    cancelDismiss();
    if (dialog.open && !timeline && !reveal.hidden && !document.hidden) {
      dismissTimer = setTimeout(() => dialog.close(), 2600);
    }
  }
  function showTitle() {
    if (!reveal.hidden) return;
    dialog.classList.add('doom-title-visible');
    reveal.hidden = false;
    status.textContent = 'Doomsday is here';
  }
  function finish() {
    // Hold the last cloud frame behind the title without running the effect.
    if (draw && !reduce.matches) draw(duration);
    else canvas.width = canvas.width;
    clearIntro();
    dialog.classList.add('doom-finished');
    showTitle();
    if (document.activeElement === skip) close.focus();
    skip.hidden = true;
    scheduleDismiss();
  }
  function play() {
    draw = createCollision(canvas, handStage);
    if (!draw) return finish();
    status.textContent = 'Four universes converge';
    const wash = dialog.querySelector('.doom-wash');
    const animation = wash.animate([{ opacity: 0 }, { opacity: 0.87, offset: 0.22 }, { opacity: 0.92 }], {
      duration,
      fill: 'both',
    });
    timeline = animation;
    animation.onfinish = () => {
      if (timeline === animation && dialog.open) finish();
    };
    syncVisibility();
  }
  function syncVisibility() {
    cancelAnimationFrame(frame);
    if (document.hidden) timeline?.pause();
    else if (timeline) {
      if (timeline.playState === 'paused') timeline.play();
      render();
    }
    scheduleDismiss();
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  window.addEventListener('pagehide', () => dialog.close(), options);
  document.addEventListener('visibilitychange', syncVisibility, options);
  reduce.addEventListener(
    'change',
    () => {
      if (reduce.matches) finish();
    },
    options,
  );
  close.onclick = () => dialog.close();
  skip.onclick = finish;
  dialog.addEventListener(
    'close',
    () => {
      cancelDismiss();
      events.abort();
      clearIntro();
      dialog.remove();
    },
    { once: true },
  );
  if (!dialog.animate || reduce.matches) finish();
  else play();
}
