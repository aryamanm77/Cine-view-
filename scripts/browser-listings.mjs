import assert from 'node:assert/strict';
const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: ['--disable-webgl'],
});
const context = await browser.newContext({
  viewport: { width: 320, height: 568 },
  hasTouch: true,
  isMobile: true,
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
let current = 'test-release';
const section = (name, id) =>
  `<section id="${name}"><div class="bh-movie-box"><a href="https://www.bollywoodhungama.com/movie/${id}/" title="${id}"><img data-src="https://stat4.bollywoodhungama.in/wp-content/uploads/2026/09/test-165x212.jpg"></a>${name.includes('coming') ? '<time datetime="2099-01-01"></time>' : ''}</div></section>`;
await page.route('https://www.bollywoodhungama.com/movies/', (route) =>
  route.fulfill({
    contentType: 'text/html',
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: section('bh-in-theatres-section', current) + section('bh-movies-up-coming', 'future-title'),
  }),
);
await page.addInitScript(() => {
  Object.defineProperty(navigator, 'geolocation', {
    value: { getCurrentPosition: (_, fail) => fail({ code: 1 }) },
  });
});
try {
  await page.goto(root);
  await page.waitForFunction(() => localStorage.getItem('cineview.releases.v2'));
  assert.equal(await page.locator('.poster-card').count(), 30);
  const top = await page.locator('.poster-card h3').allTextContents();
  assert.ok(top.includes('Jailer 2') && !top.includes(current));
  await page.locator('[data-status=theatres]').tap();
  assert.equal(await page.locator('.poster-card h3').textContent(), current);
  current = 'replacement-release';
  await page.evaluate(() => {
    const key = 'cineview.releases.v2';
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)), updated: 0 }));
  });
  await page.reload();
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem('cineview.releases.v2')).current[0].id === 'replacement-release',
  );
  await page.locator('[data-status=theatres]').tap();
  assert.equal(await page.locator('.poster-card h3').textContent(), current);
  const other = await page.context().newPage();
  await other.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
  await other.goto(root);
  await other.evaluate(() => {
    const key = 'cineview.releases.v2';
    const snapshot = JSON.parse(localStorage.getItem(key));
    snapshot.current[0].title = 'Updated across tabs';
    snapshot.updated = Date.now();
    localStorage.setItem(key, JSON.stringify(snapshot));
  });
  await page.getByRole('heading', { name: 'Updated across tabs' }).waitFor();
  await other.close();
  await page.locator('.location-link').tap();
  await page.locator('#detect-city').tap();
  await page.getByText(/Location access is off/).waitFor();
  await page.locator('#city-query').fill('Bangalore');
  await page.locator('[data-city=Bengaluru]:visible').tap();
  await page.waitForFunction(
    () => document.querySelector('.location-link span')?.textContent === 'Bengaluru',
  );
  await page.locator('.hero-dot[aria-label="Ramayana"]').tap();
  await page.locator('.hero-actions a').first().tap();
  await page.locator('.venue-browser summary').tap();
  assert.match(
    await page.locator('.live-actions a').first().getAttribute('href'),
    /inoxmovies.com\/moviesessions\/bengaluru\/ramayana/,
  );
  await page.locator('#venue-query').fill('orion');
  assert.ok((await page.locator('.venue-list a').count()) >= 1);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log(
    'Passed listing refresh and removal, location denial, manual city alias, venue filter and operator session links.',
  );
} finally {
  await browser.close();
}
