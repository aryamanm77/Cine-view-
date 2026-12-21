// Resolve the public Disney film page's current progressive trailer URL.
// The browser fetches the media from Disney's CDN using the URL as published.
const filmPage = 'https://movies.disney.com/avengers-doomsday';
const cdn = 'https://mh-kaltura.akamaized.net';
const entry = '/serveFlavor/entryId/1_1m4ncmf7/';
const refreshMs = 2 * 60_000;
let cached;
let request;

async function publishedTrailer() {
  if (cached?.until > Date.now()) return cached.url;
  if (request) return request;
  request = (async () => {
    const page = new URL(filmPage);
    page.searchParams.set('trailer', String(Math.floor(Date.now() / refreshMs)));
    const response = await fetch(page, {
      headers: { Accept: 'text/html' },
      signal: AbortSignal.timeout(5500),
    });
    if (!response.ok || new URL(response.url).origin !== page.origin)
      throw new Error('Publisher unavailable');

    const candidates = [];
    const html = await response.text();
    for (const match of html.matchAll(
      /"url":\s*"(https:\/\/mh-kaltura\.akamaized\.net\/[^"\s]+)"\s*,\s*"width":\s*(\d+)/g,
    )) {
      const url = new URL(match[1]);
      if (url.origin === cdn && url.pathname.includes(entry) && url.pathname.endsWith('/a.mp4')) {
        candidates.push({ url: match[1], width: Number(match[2]) });
      }
    }
    // The screen is normally a fraction of the viewport. Use the medium
    // rendition where available to avoid downloading a full HD trailer.
    candidates.sort((a, b) => Math.abs(a.width - 854) - Math.abs(b.width - 854));
    if (!candidates.length) throw new Error('Publisher trailer missing');
    cached = { url: candidates[0].url, until: Date.now() + refreshMs };
    return cached.url;
  })();
  try {
    return await request;
  } finally {
    request = null;
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }
  try {
    const url = await publishedTrailer();
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
    res.end(JSON.stringify({ url }));
  } catch {
    res.statusCode = 503;
    res.end(JSON.stringify({ error: 'Official trailer temporarily unavailable' }));
  }
}
