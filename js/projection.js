import * as T from 'three';
import { CSS3DObject, CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js';
import { clipFor, embedUrl, trailerFrame, playerOrigin } from './trailers.js';

export function cinemaProjection({ holder, film, screen, invalidate, report }) {
  const clip = clipFor(film);
  if (!clip) return null;

  const still = screen.material;
  const scope = screen.geometry.parameters;
  const scopedRatio = scope.width / scope.height;
  let allowed = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let available = true;
  let visible = true;
  let running = false;
  let state = 'off';
  let muted = true;
  let element;
  let nativeVideo, videoCallback;
  const events = new AbortController();
  let mediaMaterial;
  let mediaScene;
  let css;
  let host;
  let connectTimer;
  let startTimer;

  if (clip.file) {
    nativeVideo = document.createElement('video');
    nativeVideo.muted = true;
    nativeVideo.defaultMuted = true;
    nativeVideo.playsInline = true;
    nativeVideo.loop = true;
    nativeVideo.preload = 'none';
    nativeVideo.src = clip.file;
    const texture = new T.VideoTexture(nativeVideo);
    texture.colorSpace = T.SRGBColorSpace;
    mediaMaterial = new T.MeshBasicMaterial({ map: texture });
    nativeVideo.addEventListener(
      'loadedmetadata',
      () => {
        const aspect = nativeVideo.videoWidth / nativeVideo.videoHeight;
        texture.repeat.y = Math.min(1, aspect / scopedRatio);
        texture.offset.y = (1 - texture.repeat.y) / 2;
      },
      { signal: events.signal },
    );
    nativeVideo.addEventListener('error', fail, { signal: events.signal });
    const nextFrame = () => {
      if (!nativeVideo.paused) invalidate();
      videoCallback = nativeVideo.requestVideoFrameCallback?.(nextFrame);
    };
    videoCallback = nativeVideo.requestVideoFrameCallback?.(nextFrame);
  } else {
    // Write transparent black at the screen's own depth. The iframe stays on
    // the publisher's origin and the theatre still occludes it in the usual way.
    mediaMaterial = new T.MeshBasicMaterial({
      color: 0x000000,
      opacity: 0,
      blending: T.NoBlending,
      toneMapped: false,
    });
    css = new CSS3DRenderer();
    css.domElement.className = 'projection-layer';
    css.domElement.setAttribute('aria-hidden', 'true');
    holder.prepend(css.domElement);
    mediaScene = new T.Scene();
    host = document.createElement('div');
    host.className = 'projection-surface';
    host.style.width = '960px';
    host.style.height = `${960 / scopedRatio}px`;
    const panel = new CSS3DObject(host);
    panel.position.copy(screen.position);
    panel.scale.setScalar(scope.width / 960);
    mediaScene.add(panel);
    window.addEventListener('message', handlePlayer);
  }

  function updateState(next) {
    state = next;
    report({ allowed, state, muted });
  }

  function showVideo() {
    if (!running || state === 'playing') return;
    clearTimeout(startTimer);
    clearInterval(connectTimer);
    screen.material = mediaMaterial;
    updateState('playing');
    invalidate();
  }

  function fail() {
    if (!running) return;
    allowed = false;
    sync();
    updateState('unavailable');
  }

  function send(message) {
    element?.contentWindow?.postMessage(
      JSON.stringify({ ...message, id: 'cineview', channel: 'widget' }),
      playerOrigin,
    );
  }

  function subscribe() {
    send({ event: 'listening' });
    for (const name of ['onReady', 'onStateChange', 'onError', 'onAutoplayBlocked']) {
      send({ event: 'command', func: 'addEventListener', args: [name] });
    }
  }

  function handlePlayer(event) {
    if (!running || event.origin !== playerOrigin || event.source !== element?.contentWindow) return;
    let message;
    try {
      message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
    } catch {
      return;
    }
    if (!message || typeof message !== 'object') return;

    // The iframe sends the same player events to its parent as the IFrame API.
    if (message.event === 'onError' || message.event === 'onAutoplayBlocked') {
      fail();
      return;
    }
    if (message.event === 'initialDelivery' || message.event === 'onReady') clearInterval(connectTimer);
    const playerMuted = message.info?.muted;
    if (typeof playerMuted === 'boolean' && playerMuted !== muted) {
      muted = playerMuted;
      updateState(state);
    }
    if (message.event === 'onStateChange' ? message.info === 1 : message.info?.playerState === 1) showVideo();
  }

  function sync() {
    const play = allowed && available && visible && !document.hidden;
    if (play === running) return;
    running = play;
    if (running) {
      updateState('loading');
      if (nativeVideo) {
        nativeVideo.play().then(showVideo).catch(fail);
      } else {
        const iframe = trailerFrame(film.title);
        element = iframe;
        iframe.tabIndex = -1;
        iframe.src = embedUrl(clip, { projected: true });
        iframe.addEventListener('load', subscribe, { once: true });
        host.replaceChildren(iframe);
        connectTimer = setInterval(subscribe, 650);
      }
      startTimer = setTimeout(fail, 14000);
    } else {
      clearTimeout(startTimer);
      clearInterval(connectTimer);
      nativeVideo?.pause();
      if (nativeVideo) nativeVideo.muted = true;
      muted = true;
      host?.replaceChildren();
      element = null;
      screen.material = still;
      updateState('off');
    }
    invalidate();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(holder);
  updateState('off');
  document.addEventListener('visibilitychange', sync);

  return {
    setAvailable(value) {
      available = value;
      sync();
    },
    toggle() {
      allowed = !allowed;
      sync();
      return allowed;
    },
    toggleSound() {
      if (nativeVideo && state === 'playing') {
        nativeVideo.muted = muted = !muted;
        updateState(state);
        return;
      }
      if (!element || state !== 'playing') return;
      muted = !muted;
      send({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] });
      updateState(state);
    },
    resize(width, height) {
      css?.setSize(width, height);
    },
    render(camera) {
      if (running && css) css.render(mediaScene, camera);
    },
    get embedded() {
      return Boolean(css && screen.material === mediaMaterial);
    },
    get needsFrames() {
      return Boolean(nativeVideo && !nativeVideo.requestVideoFrameCallback && state === 'playing');
    },
    dispose() {
      available = false;
      sync();
      events.abort();
      if (videoCallback !== undefined) nativeVideo.cancelVideoFrameCallback(videoCallback);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('message', handlePlayer);
      css?.domElement.remove();
      nativeVideo?.removeAttribute('src');
      nativeVideo?.load();
      mediaMaterial.map?.dispose();
      mediaMaterial.dispose();
    },
  };
}
