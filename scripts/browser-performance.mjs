import assert from 'node:assert/strict';
const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: ['--disable-webgl'],
});
const page = await browser.newPage();
try {
  // Exercise a filled release cache without network latency or poster decoding.
  await page.route('https://**/*', (route) => route.abort());
  await page.addInitScript(() => {
    const section = (prefix, date) =>
      Array.from({ length: 30 }, (_, i) => ({
        id: prefix + i,
        title: prefix + ' ' + i,
        date,
        poster: 'https://media5.bollywoodhungama.in/wp-content/uploads/test.jpg',
      }));
    const current = section('current', '2026-01-01'),
      soon = section('coming', '2099-01-01');
    localStorage.setItem(
      'cineview.releases.v2',
      JSON.stringify({ current, soon, history: [...current, ...soon], updated: Date.now() }),
    );
  });
  await page.goto(new URL('movies.html', root).href);
  await page.locator('#query').waitFor();
  const result = await page.evaluate(() => {
    const query = document.querySelector('#query');
    const samples = [];
    for (let n = 0; n < 17; n++) {
      const start = performance.now();
      for (const value of ['c', 'cu', 'cur', 'curr', 'current', 'current 2', 'current 22', '']) {
        query.value = value;
        query.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (n >= 2) samples.push(performance.now() - start);
    }
    return {
      medianMs: samples.sort((a, b) => a - b)[7],
      count: document.querySelectorAll('.poster-card').length,
    };
  });
  assert.equal(result.count, 30);
  console.log('Eight synchronous search updates, median of 15 runs', result);
} finally {
  await browser.close();
}
