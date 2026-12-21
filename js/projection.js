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
  let element, connectTimer, startTimer, revealTimer;
  let css, host, mediaScene, embeddedMaterial;
  let nativeVideo, nativeMaterial, videoCallback;
  let nativeAttempt;

  if (clip.file || clip.projectionSource) {
    nativeVideo = document.createElement('video');
    if (clip.projectionSource) nativeVideo.crossOrigin = 'anonymous';
    nativeVideo.muted = true;
    nativeVideo.defaultMuted = true;
    nativeVideo.playsInline = true;
    nativeVideo.loop = true;
    nativeVideo.preload = 'none';
    const texture = new T.VideoTexture(nativeVideo);
    texture.colorSpace = T.SRGBColorSpace;
    nativeMaterial = new T.MeshBasicMaterial({ map: texture });
    nativeVideo.onloadedmetadata = () => {
      const aspect = nativeVideo.videoWidth / nativeVideo.videoHeight;
      texture.repeat.y = Math.min(1, aspect / scopedRatio);
      texture.offset.y = (1 - texture.repeat.y) / 2;
    };
    nativeVideo.onplaying = () => {
      if (nativeAttempt) showVideo(nativeMaterial);
    };
    nativeVideo.onwaiting = () => {
      if (nativeAttempt && state === 'playing') waitForFrame();
    };
    nativeVideo.onerror = () => {
      if (nativeAttempt) nativeFailed();
    };
    const nextFrame = () => {
      if (!nativeVideo.paused) invalidate();
      videoCallback = nativeVideo.requestVideoFrameCallback?.(nextFrame);
    };
    videoCallback = nativeVideo.requestVideoFrameCallback?.(nextFrame);
  }

  function updateState(next) {
    state = next;
    report({ allowed, state, muted });
  }

  function waitForFrame() {
    screen.material = still;
    clearTimeout(revealTimer);
    clearTimeout(startTimer);
    startTimer = setTimeout(nativeAttempt ? nativeFailed : fail, 14000);
    updateState('loading');
    invalidate();
  }

  function showVideo(material) {
    if (!running || state === 'playing') return;
    clearTimeout(startTimer);
    clearInterval(connectTimer);
    screen.material = material;
    updateState('playing');
    invalidate();
  }

  function fail() {
    if (!running) return;
    allowed = false;
    sync();
    updateState('unavailable');
  }

  function stopNative() {
    nativeAttempt?.abort();
    nativeAttempt = null;
    if (!nativeVideo) return;
    nativeVideo.pause();
    nativeVideo.muted = true;
    if (clip.projectionSource && nativeVideo.hasAttribute('src')) {
      nativeVideo.removeAttribute('src');
      nativeVideo.load();
    }
  }

  function nativeFailed() {
    clearTimeout(startTimer);
    stopNative();
    muted = true;
    if (clip.youtube) {
      startEmbed();
      waitForFrame();
    } else fail();
  }

  async function startNative() {
    const attempt = new AbortController();
    nativeAttempt = attempt;
    try {
      let src = clip.file;
      if (clip.projectionSource) {
        const response = await fetch(clip.projectionSource, { signal: attempt.signal });
        if (!response.ok) throw new Error('Official trailer unavailable');
        ({ url: src } = await response.json());
        const published = new URL(src);
        if (published.origin !== 'https://mh-kaltura.akamaized.net' || !published.pathname.endsWith('/a.mp4'))
          throw new Error('Unexpected trailer source');
      }
      if (attempt.signal.aborted) return;
      if (nativeVideo.getAttribute('src') !== src) nativeVideo.src = src;
      await nativeVideo.play();
    } catch {
      if (!attempt.signal.aborted) nativeFailed();
    }
  }

  function startEmbed() {
    if (!css) {
      // The whole player is revealed at the screen's depth once it has
      // started. No controls or pixels inside the publisher's frame are altered.
      embeddedMaterial = new T.MeshBasicMaterial({
        color: 0x000000,
        opacity: 0,
        blending: T.NoBlending,
        toneMapped: false,
      });
      css = new CSS3DRenderer();
      css.domElement.className = 'projection-layer';
      css.domElement.setAttribute('aria-hidden', 'true');
      holder.prepend(css.domElement);
      css.setSize(holder.clientWidth, holder.clientHeight);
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
    const iframe = trailerFrame(film.title);
    element = iframe;
    iframe.tabIndex = -1;
    iframe.src = embedUrl(clip, { projected: true });
    iframe.addEventListener('load', subscribe, { once: true });
    host.replaceChildren(iframe);
    connectTimer = setInterval(subscribe, 650);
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
    if (!running || !element || event.origin !== playerOrigin || event.source !== element.contentWindow)
      return;
    let message;
    try {
      message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
    } catch {
      return;
    }
    if (!message || typeof message !== 'object') return;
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
    const playerState = message.event === 'onStateChange' ? message.info : message.info?.playerState;
    if (playerState === 1 && state !== 'playing' && !revealTimer) {
      // The embedded player can briefly show a startup overlay after PLAYING.
      // Give it time to dismiss its own overlay before projecting the frame.
      clearTimeout(startTimer);
      revealTimer = setTimeout(() => {
        revealTimer = null;
        showVideo(embeddedMaterial);
      }, 2400);
    } else if ([0, 2, 3].includes(playerState) && (revealTimer || state === 'playing')) {
      clearTimeout(revealTimer);
      revealTimer = null;
      waitForFrame();
    }
  }

  function sync() {
    const play = allowed && available && visible && !document.hidden;
    if (play === running) return;
    running = play;
    if (running) {
      if (nativeVideo) startNative();
      else startEmbed();
      waitForFrame();
    } else {
      clearTimeout(startTimer);
      clearTimeout(revealTimer);
      revealTimer = null;
      clearInterval(connectTimer);
      stopNative();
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
      if (nativeAttempt && state === 'playing') {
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
      if (running && css && element) css.render(mediaScene, camera);
    },
    get embedded() {
      return Boolean(embeddedMaterial && screen.material === embeddedMaterial);
    },
    get needsFrames() {
      return Boolean(nativeAttempt && !nativeVideo.requestVideoFrameCallback && state === 'playing');
    },
    dispose() {
      available = false;
      sync();
      if (videoCallback !== undefined) nativeVideo.cancelVideoFrameCallback(videoCallback);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('message', handlePlayer);
      css?.domElement.remove();
      if (nativeVideo) {
        nativeVideo.onplaying =
          nativeVideo.onwaiting =
          nativeVideo.onerror =
          nativeVideo.onloadedmetadata =
            null;
        nativeVideo.removeAttribute('src');
        nativeVideo.load();
      }
      nativeMaterial?.map.dispose();
      nativeMaterial?.dispose();
      embeddedMaterial?.dispose();
    },
  };
}
