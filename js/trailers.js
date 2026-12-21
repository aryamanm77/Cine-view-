import legacyTeaser from '../assets/posters/horizon-teaser.mp4?url';

export const playerOrigin = 'https://www.youtube-nocookie.com';
export function clipFor(film) {
  if (film.id === 'avengers-doomsday-english' && film.trailer) {
    return { ...film.trailer, projectionSource: './api/doomsday-trailer' };
  }
  return film.trailer ?? (film.id === 'last-horizon' ? { file: legacyTeaser } : null);
}
export const watchUrl = (clip) => `https://www.youtube.com/watch?v=${clip.youtube}`;

export function embedUrl(clip, { projected = false } = {}) {
  const options = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0' });
  if (projected) {
    options.set('mute', '1');
    options.set('controls', '0');
    options.set('disablekb', '1');
    options.set('fs', '0');
    options.set('enablejsapi', '1');
    options.set('origin', location.origin);
    options.set('loop', '1');
    options.set('playlist', clip.youtube);
  }
  return `${playerOrigin}/embed/${clip.youtube}?${options}`;
}

export function trailerFrame(title) {
  const iframe = document.createElement('iframe');
  iframe.title = `${title} official trailer`;
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  return iframe;
}
