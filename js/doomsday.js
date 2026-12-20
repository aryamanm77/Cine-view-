import '../css/doomsday.css';
import { icon, icons } from './ui.js';
import { theatres } from './data.js';
import { countdownTarget, clockParts } from './doom-clock.js';

const labels = ['Months', 'Days', 'Hours', 'Minutes', 'Seconds'];
const duration = 9900;

// Animate compositor layers, leaving the catalogue mounted in place. The
// animations are scoped to a single play and cancelled together on dismissal.
function animateIntro(dialog) {
  const tracks = [];
  function track(node, frames, delay, ms, easing = 'linear') {
    if (!node) return;
    const animation = node.animate(frames, { duration: ms, delay, easing, fill: 'both' });
    tracks.push(animation);
    return animation;
  }
  const get = (selector) => dialog.querySelector(selector);
  track(
    get('.doom-wash'),
    [
      { opacity: 0 },
      { opacity: 0.22, offset: 0.105 },
      { opacity: 0.86, offset: 0.39 },
      { opacity: 0.96, offset: 0.72 },
      { opacity: 0.99 },
    ],
    640,
    5350,
  );
  track(
    get('.doom-energy'),
    [
      { opacity: 0, transform: 'translateY(15%) scale(1.15)' },
      { opacity: 1, offset: 0.19 },
      { opacity: 0.65, offset: 0.46 },
      { opacity: 0, transform: 'translateY(-12%) scale(1.05)' },
    ],
    680,
    4200,
  );
  track(
    get('.doom-hands'),
    [
      { transform: 'translateY(108%)' },
      { transform: 'translateY(-2%)', offset: 0.12, easing: 'ease-out' },
      { transform: 'translateY(0)', offset: 0.19 },
      { transform: 'translateY(0)', offset: 0.89, easing: 'ease-in' },
      { transform: 'translateY(108%)' },
    ],
    980,
    2850,
  );
  const clock = track(
    get('.doom-clock'),
    [
      { opacity: 0 },
      { opacity: 0, offset: 0.275 },
      { opacity: 1, offset: 0.62 },
      { opacity: 1, offset: 0.96 },
      { opacity: 0 },
    ],
    0,
    duration,
  );
  // The lower parts of the homepage break away first, under the green veil.
  const blocks = [
    '#open-marvel',
    '#lineup .section-heading',
    '.hero-controls',
    '.hero-preview',
    '.hero-actions',
    '.hero-meta',
    '.hero-story',
    '#hero-copy h1',
  ];
  blocks.forEach((selector, i) => {
    const sign = i % 2 ? 1 : -1;
    track(
      document.querySelector(selector),
      [
        { transform: 'none', opacity: 1 },
        { transform: 'translate(0, 4vh) rotate(' + sign * 7 + 'deg)', opacity: 0.95, offset: 0.35 },
        { transform: 'translate(' + sign * 12 + 'vw, 85vh) rotate(' + sign * 62 + 'deg)', opacity: 0 },
      ],
      1590 + i * 135,
      1210,
      'ease-in',
    );
  });
  return { tracks, clock };
}

export function playEffect(showtimes, releaseDate) {
  const dialog = document.createElement('dialog');
  dialog.className = 'doom-effect';
  dialog.setAttribute('aria-label', 'Doomsday countdown');
  dialog.innerHTML = `
    <div class="doom-wash" aria-hidden="true"></div>
    <div class="doom-energy" aria-hidden="true"></div>
    <div class="doom-hands" aria-hidden="true"></div>
    <div class="doom-clock" aria-hidden="true">
      <div>DOOMSDAY IS COMING</div>
      <div class="doom-time">${labels.map((label) => '<span><b>00</b><small>' + label + '</small></span>').join('')}</div>
      <div class="doom-target" hidden></div>
    </div>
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
  const digits = dialog.querySelectorAll('.doom-time b');
  const target = dialog.querySelector('.doom-target');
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
  let dismissTimer, clockTimer, deadline;
  const times = theatres.flatMap((theatre) => theatre.times);
  function updateClock() {
    clearTimeout(clockTimer);
    if (document.hidden || !dialog.open || !reveal.hidden) return;
    const now = Date.now();
    if (now >= deadline.at) return finish();
    clockParts(now, deadline.at).forEach((value, i) => {
      const text = String(value).padStart(2, '0');
      if (digits[i].textContent !== text) digits[i].textContent = text;
    });
    clockTimer = setTimeout(updateClock, ((deadline.at - now) % 1000) + 1);
  }
  function clearIntro() {
    clearTimeout(clockTimer);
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
    deadline = countdownTarget(Date.now(), releaseDate, times);
    target.hidden = !deadline.demo;
    target.textContent = deadline.demo
      ? 'Next demo show · ' +
        new Date(deadline.at).toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }) +
        ' IST'
      : '';
    status.textContent = deadline.demo ? target.textContent : 'Counting down to Doomsday on ' + releaseDate;
    const intro = animateIntro(dialog);
    tracks = intro.tracks;
    const clock = intro.clock;
    clock.onfinish = () => {
      if (tracks.includes(clock) && dialog.open) finish();
    };
    syncVisibility();
  }
  function syncVisibility() {
    clearTimeout(clockTimer);
    for (const track of tracks) {
      if (document.hidden) track.pause();
      else if (track.playState === 'paused') track.play();
    }
    if (!document.hidden && tracks.length) updateClock();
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
