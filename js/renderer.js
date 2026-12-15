import { seatLabels } from './seat-labels.js';
import * as T from 'three';
import { buildAuditorium } from './auditorium.js';
import { cinemaCamera } from './camera.js';
import { seatInteraction } from './seat-interaction.js';
import { cinemaProjection } from './projection.js';

const profiles = {
  Low: { ratio: 0.73, floor: 0.5, shadow: 0, bloom: false },
  Medium: { ratio: 1.15, floor: 0.65, shadow: 0, bloom: false },
  High: { ratio: 1.5, floor: 0.79, shadow: 1024, bloom: false },
  Ultra: { ratio: 1.8, floor: 0.95, shadow: 2048, bloom: true },
};
function recommendedProfile(renderer) {
  const gl = renderer.getContext();
  const name = gl.getExtension('WEBGL_debug_renderer_info');
  if (name && /swiftshader|llvmpipe|software/i.test(gl.getParameter(name.UNMASKED_RENDERER_WEBGL)))
    return 'Low';
  if ((navigator.deviceMemory ?? 8) <= 3 || (navigator.hardwareConcurrency ?? 8) <= 3) return 'Low';
  if (matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory ?? 8) <= 6) return 'Medium';
  return 'High';
}

export async function createTheatre({
  holder,
  film,
  onProgress,
  onSelect,
  onHover,
  onContext,
  onTrailer = () => {},
}) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x151111);
  const canvas = document.createElement('canvas');
  const options = { antialias: true, powerPreference: 'high-performance', alpha: true };
  const context = canvas.getContext('webgl2', options);
  if (!context) throw new Error('WebGL 2 could not start.');
  const renderer = new T.WebGLRenderer({ ...options, canvas, context });
  renderer.info.autoReset = false;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  canvas.tabIndex = 0;
  canvas.setAttribute(
    'aria-label',
    'Interactive 3D cinema. Arrow keys rotate or look around. Shift and arrow keys pan. Plus and minus zoom. Home resets the view. Use Find seat to select seats by keyboard.',
  );
  holder.append(canvas);
  const controller = cinemaCamera(canvas, invalidate);
  const labels = seatLabels(holder);
  const auto = recommendedProfile(renderer);
  let quality = auto;
  let lightsOff = false;
  let ratio = 1;
  let frame = 0,
    lost = false,
    disposed = false,
    steadyFrames = [],
    framesSinceResize = 0;
  let layout = null,
    activeFilm = true,
    composer = null,
    effectsRequest = null,
    pointer = null,
    projection = null;
  let previousStatus, previousFocus, previousHover, previousSelection;
  let runUntil = 0,
    lastTime = 0,
    sample = null,
    statistics = null;

  const maxSize = context.getParameter(context.MAX_RENDERBUFFER_SIZE);
  const events = new AbortController();
  let viewportWidth = 0,
    viewportHeight = 0;
  let effectsFailed = false;
  const visible = () => activeFilm && !document.hidden;
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        stopMeasurement();
      } else invalidate();
    },
    { signal: events.signal },
  );
  const observer = new ResizeObserver(() => {
    resize();
    invalidate();
  });
  observer.observe(holder);
  function releaseEffects() {
    composer?.dispose();
    composer = null;
  }
  function prepareEffects() {
    if (effectsFailed || composer || effectsRequest) return;
    effectsRequest = import('./cinema-effects.js')
      .then(({ createEffects }) => {
        if (lost || disposed || !profiles[quality].bloom || projection?.embedded) return;
        composer = createEffects(renderer, scene, controller.camera);
        invalidate();
      })
      .catch((error) => {
        effectsFailed = true;
        console.warn('Ultra post-processing unavailable', error);
      })
      .finally(() => {
        effectsRequest = null;
      });
  }
  function resize(force = false) {
    const w = holder.clientWidth,
      h = holder.clientHeight;
    if (!w || !h) return;
    // Cap the drawing buffer on high-DPI and ultrawide displays.
    const pixels = quality === 'Ultra' ? 5200000 : 3400000;
    const resolution = Math.min(ratio, Math.sqrt(pixels / (w * h)), maxSize / Math.max(w, h));
    if (!force && w === viewportWidth && h === viewportHeight && resolution === renderer.getPixelRatio())
      return;
    viewportWidth = w;
    viewportHeight = h;
    renderer.setDrawingBufferSize(w, h, resolution);
    controller.resize(w, h);
    projection?.resize(w, h);
    composer?.resize(w, h, resolution);
  }
  function applyQuality(value) {
    quality = value === 'Auto' ? auto : profiles[value] ? value : auto;
    const profile = profiles[quality];
    effectsFailed = false;
    ratio = Math.min(devicePixelRatio || 1, profile.ratio);
    layout.setLighting(lightsOff, quality === 'Low', Boolean(profiles[quality].shadow));
    if (!profile.bloom && composer) releaseEffects();
    renderer.shadowMap.enabled = Boolean(profile.shadow);
    layout.fill.castShadow = Boolean(profile.shadow);
    if (!profile.shadow || layout.fill.shadow.mapSize.x !== profile.shadow) {
      layout.fill.shadow.map?.dispose();
      layout.fill.shadow.map = null;
      if (profile.shadow) layout.fill.shadow.mapSize.setScalar(profile.shadow);
    }
    renderer.shadowMap.needsUpdate = true;
    if (profile.shadow)
      layout.loadDetail().then((changed) => {
        if (changed && !disposed && renderer.shadowMap.enabled) {
          renderer.shadowMap.needsUpdate = true;
          invalidate();
        }
      });
    framesSinceResize = 0;
    steadyFrames = [];
    resize(true);
    invalidate();
  }

  function invalidate() {
    if (!frame && !lost && !disposed && visible() && layout) frame = requestAnimationFrame(draw);
  }

  function draw(now) {
    frame = 0;
    if (lost || disposed || !visible() || !layout) return;
    const continuous = controller.update(now) || now < runUntil || sample || projection?.needsFrames;
    layout.setAudienceView(controller.mode === 'seat', controller.camera);
    layout.roof.visible = controller.camera.position.y < 8.23;
    layout.seatInstances.update(
      controller.camera,
      quality,
      // Low can run below one physical pixel per CSS pixel. Do not
      // upload close-up detail that the drawing buffer cannot resolve.
      Math.min(viewportHeight, canvas.height),
      renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate,
    );
    projection?.render(controller.camera);
    renderer.info.reset();
    if (profiles[quality].bloom && !projection?.embedded && !composer && !effectsRequest) prepareEffects();
    if (composer && !projection?.embedded) composer.render();
    else renderer.render(scene, controller.camera);
    labels.render(controller);
    if (sample) {
      if (sample.start === null) sample.start = now;
      sample.frames++;
      if (now - sample.start >= sample.ms && sample.frames > 1) {
        statistics = {
          fps: Math.round((((sample.frames - 1) * 1000) / (now - sample.start)) * 10) / 10,
          quality,
          ratio: Math.round(renderer.getPixelRatio() * 100) / 100,
          triangles: renderer.info.render.triangles,
          width: canvas.width,
          height: canvas.height,
        };
        sample.resolve(statistics);
        sample = null;
      }
    }
    if (continuous) {
      const elapsed = now - lastTime;
      // Ignore tab suspensions and one-off shader compilation. Keep a
      // margin between lowering resolution and trying to recover detail.
      if (elapsed > 3 && elapsed < 1000) steadyFrames.push(Math.min(100, elapsed));
      framesSinceResize++;
      if (!sample && steadyFrames.length >= 12 && framesSinceResize > 13) {
        const average = steadyFrames.reduce((sum, time) => sum + time, 0) / steadyFrames.length;
        const profile = profiles[quality];
        if (average > 23 && ratio > profile.floor) {
          ratio = Math.max(profile.floor, ratio - 0.13);
          resize();
          framesSinceResize = 0;
        } else if (
          average < 18 &&
          ratio < Math.min(devicePixelRatio || 1, profile.ratio) &&
          framesSinceResize > 90
        ) {
          ratio = Math.min(devicePixelRatio || 1, profile.ratio, ratio + 0.08);
          resize();
          framesSinceResize = 0;
        }
        steadyFrames = [];
      }
      invalidate();
    } else steadyFrames = [];
    lastTime = now;
  }

  const keepRendering = () => {
    runUntil = performance.now() + 160;
    invalidate();
  };
  controller.controls.addEventListener('start', keepRendering);
  controller.controls.addEventListener('end', keepRendering);

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      lost = true;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      stopMeasurement();
      projection?.setAvailable(false);
      releaseEffects();
      onContext('lost');
    },
    { signal: events.signal },
  );
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      lost = false;
      if (layout) applyQuality(quality);
      projection?.setAvailable(activeFilm && controller.mode !== 'overhead');
      onContext('restored');
      invalidate();
    },
    { signal: events.signal },
  );

  try {
    layout = await buildAuditorium(scene, film, onProgress, invalidate, !profiles[auto].shadow);
    projection = cinemaProjection({ holder, film, screen: layout.screen, invalidate, report: onTrailer });
    pointer = seatInteraction(canvas, controller, layout.targets, labels.pinAt, onSelect, onHover);
    applyQuality('Auto');
  } catch (error) {
    destroy();
    throw error;
  }

  function stopMeasurement() {
    if (!sample) return;
    sample.resolve(null);
    sample = null;
  }

  function destroy() {
    if (disposed) return;
    stopMeasurement();
    disposed = true;
    events.abort();
    layout?.cancelLoading();
    controller.controls.removeEventListener('start', keepRendering);
    controller.controls.removeEventListener('end', keepRendering);
    cancelAnimationFrame(frame);
    observer.disconnect();
    projection?.dispose();
    labels.destroy();
    controller.destroy();
    pointer?.dispose();
    const disposedItems = new Set();
    function release(item) {
      if (!item || disposedItems.has(item)) return;
      disposedItems.add(item);
      item.dispose();
    }
    scene.traverse((object) => {
      release(object.geometry);
      if (object.isInstancedMesh) release(object);
      if (object.material) {
        for (const value of Object.values(object.material)) if (value?.isTexture) release(value);
        release(object.material);
      }
    });
    layout?.fill.shadow.dispose();
    releaseEffects();
    renderer.dispose();
    canvas.remove();
  }

  function setLightsOff(off) {
    if (off === lightsOff) return;
    lightsOff = off;
    layout.setLighting(lightsOff, quality === 'Low', Boolean(profiles[quality].shadow));
    invalidate();
  }

  return {
    canvas,
    controller,
    auto,
    applyQuality,
    destroy,
    setLightsOff,
    updateIndicators(status, selected, hovered, focus) {
      // Moving the tooltip across the same chair has no scene-side effects.
      const selection = [...selected].join('|');
      const changed = previousStatus !== status || previousFocus !== focus || selection !== previousSelection;
      if (!changed && previousHover === hovered) return;
      if (changed) labels.sync(selected, focus, status);
      previousStatus = status;
      previousFocus = focus;
      previousSelection = selection;
      previousHover = hovered;
      layout.updateIndicators(status, selected, hovered, focus);
      invalidate();
    },
    show(mode) {
      activeFilm = true;
      setLightsOff(false);
      projection?.setAvailable(mode !== 'overhead');
      if (mode === 'overhead') controller.overhead();
      else controller.overview();
      pointer.clear();
      invalidate();
    },
    pause() {
      activeFilm = false;
      projection?.setAvailable(false);
      pointer.clear();
      stopMeasurement();
    },
    preview(seat) {
      activeFilm = true;
      projection?.setAvailable(true);
      pointer.clear();
      controller.fromSeat(seat);
      invalidate();
    },
    toggleTrailer() {
      return projection?.toggle();
    },
    toggleTrailerSound() {
      projection?.toggleSound();
    },
    reset() {
      controller.mode === 'overhead' ? controller.overhead() : controller.overview();
    },
    measure(ms = 2400) {
      if (lost || disposed || !visible()) return Promise.resolve(null);
      if (sample) return Promise.resolve(statistics);
      return new Promise((resolve) => {
        sample = { ms, start: null, frames: 0, resolve };
        invalidate();
      });
    },
  };
}
