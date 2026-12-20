import '../css/doomsday.css';
import { icon, icons } from './ui.js';
import { createCollision } from './doom-collision.js';

const duration = 3650;

function animateIntro(dialog) {
  const wash = dialog
    .querySelector('.doom-wash')
    .animate([{ opacity: 0 }, { opacity: 0.94, offset: 0.25 }, { opacity: 1 }], { duration, fill: 'both' });
  const hands = [...dialog.querySelectorAll('.doom-hand')].map((hand, i) => {
    const sign = i === 0 ? -1 : 1;
    return hand.animate(
      [
        { transform: `translate(${sign * 48}%, 165%) rotate(${sign * -13}deg)`, opacity: 0 },
        { transform: `translate(${sign * 29}%, 18%) rotate(${sign * -16}deg)`, opacity: 1, offset: 0.35 },
        {
          transform: `translate(${sign * 27}%, 12%) rotate(${sign * -15}deg)`,
          opacity: 1,
          offset: 0.51,
          easing: 'ease-in',
        },
        { transform: `translate(${sign * -23}%, -9%) rotate(${sign * -27}deg)`, opacity: 1, offset: 0.674 },
        { transform: `translate(${sign * 8}%, 20%) rotate(${sign * -18}deg)`, opacity: 0.8, offset: 0.75 },
        { transform: `translate(${sign * 45}%, 120%) rotate(${sign * -8}deg)`, opacity: 0 },
      ],
      { duration, fill: 'both' },
    );
  });
  return [wash, ...hands];
}

export function playEffect(showtimes) {
  const dialog = document.createElement('dialog');
  dialog.className = 'doom-effect';
  dialog.setAttribute('aria-label', 'Doomsday animation');
  dialog.innerHTML = `
    <div class="doom-wash" aria-hidden="true"></div>
    <div class="doom-energy" aria-hidden="true"></div>
    <div class="doom-hands" aria-hidden="true"><i class="doom-hand"></i><i class="doom-hand"></i></div>
    <canvas class="doom-collision" aria-hidden="true"></canvas>
    <div class="doom-controls">
      <button type="button" data-skip>Skip</button>
      <button type="button" class="icon-button" data-close autofocus aria-label="Close effect">${icon('x')}</button>
    </div>
    <h2 hidden class="doom-reveal"><span>DOOMSDAY</span> <small>IS HERE</small></h2>
    <div class="doom-actions" hidden>
      <button type="button" data-replay>Replay</button>
      <a class="button" data-shows>Showtimes ${icon('arrow-right')}</a>
    </div>
    <p class="sr-only" role="status"></p>`;
  const canvas = dialog.querySelector('canvas');
  let draw;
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

  let tracks = [];
  let dismissTimer, frame;
  function render() {
    if (!dialog.open || document.hidden || !tracks.length) return;
    draw(Number(tracks[0].currentTime) || 0);
    frame = requestAnimationFrame(render);
  }
  function clearIntro() {
    cancelAnimationFrame(frame);
    for (const track of tracks) track.cancel();
    tracks = [];
  }
  // Return to the poster automatically, but keep the actions available
  // while someone is using them with a pointer or keyboard.
  function cancelDismiss() {
    clearTimeout(dismissTimer);
  }
  function scheduleDismiss() {
    cancelDismiss();
    if (!reveal.hidden && !document.hidden && !actions.matches(':focus-within, :hover')) {
      dismissTimer = setTimeout(() => dialog.close(), 2600);
    }
  }
  function finish() {
    clearIntro();
    dialog.classList.add('doom-finished');
    reveal.hidden = false;
    if (document.activeElement === skip) close.focus();
    skip.hidden = true;
    actions.hidden = false;
    status.textContent = 'Doomsday is here';
    scheduleDismiss();
  }
  function play() {
    cancelDismiss();
    clearIntro();
    close.focus();
    dialog.classList.remove('doom-finished');
    reveal.hidden = true;
    actions.hidden = true;
    skip.hidden = false;
    replay.textContent = 'Replay';
    draw ??= createCollision(canvas);
    if (!draw) return finish();
    status.textContent = 'Four universes converge';
    tracks = animateIntro(dialog);
    const lead = tracks[0];
    lead.onfinish = () => {
      if (tracks[0] === lead && dialog.open) finish();
    };
    syncVisibility();
  }
  function syncVisibility() {
    cancelAnimationFrame(frame);
    for (const track of tracks) {
      if (document.hidden) track.pause();
      else if (track.playState === 'paused') track.play();
    }
    if (!document.hidden && tracks.length) render();
    scheduleDismiss();
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  actions.addEventListener('focusin', cancelDismiss);
  actions.addEventListener('focusout', scheduleDismiss);
  actions.addEventListener('pointerenter', cancelDismiss);
  actions.addEventListener('pointerleave', scheduleDismiss);
  window.addEventListener('pagehide', () => dialog.close(), options);
  document.addEventListener('visibilitychange', syncVisibility, options);
  reduce.addEventListener(
    'change',
    () => {
      if (reduce.matches) finish();
    },
    options,
  );
  dialog.querySelector('[data-shows]').addEventListener('click', () => dialog.close());
  close.onclick = () => dialog.close();
  skip.onclick = finish;
  replay.onclick = play;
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
  if (!dialog.animate || reduce.matches) {
    replay.hidden = !dialog.animate;
    replay.textContent = 'Play animation';
    finish();
  } else play();
}
