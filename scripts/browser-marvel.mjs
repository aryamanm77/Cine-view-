import assert from 'node:assert/strict';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: ['--disable-webgl'],
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'reduce',
});
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const cards = page.locator('.poster-card');
const go = (path) => page.goto(new URL(path, root).href, { waitUntil: 'domcontentloaded' });
const choose = (key) => page.locator('[data-series="' + key + '"]').click();
const selectFilm = (id) => page.locator('.poster-image[href$="film=' + id + '"]').click();
page.setDefaultTimeout(10000);
try {
  await go('');
  await page.locator('#open-marvel').click();
  await page.locator('#marvel-series').waitFor();
  assert.equal(await cards.count(), 56);
  const urls = await cards.locator('.poster-image').evaluateAll((items) => items.map((i) => i.href));
  assert.equal(new Set(urls).size, 56);
  assert.match(urls[0], /avengers-doomsday-english/);
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Overflow at ' + width,
    );
  }
  await page.setViewportSize({ width: 375, height: 812 });
  for (const [group, count] of Object.entries({ mcu: 40, xmen: 14, four: 4, avengers: 6, all: 56 })) {
    await choose(group);
    assert.equal(await cards.count(), count, group);
  }
  await choose('four');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await cards.first().waitFor();
  assert.equal(await cards.count(), 4);
  await choose('avengers');
  await selectFilm('avengers-secret-wars');
  await page.locator('h1').waitFor();
  assert.equal(await page.locator('.showtime').count(), 0);
  await page.locator('.back-link').click();
  await choose('xmen');
  assert.match(await page.locator('#marvel-series img').getAttribute('src'), /tt3385516/);
  await selectFilm('logan');
  await page.locator('#open-trailer').click();
  assert.match(await page.locator('#trailer iframe').getAttribute('src'), /XaE_9pfybL4/);
  await page.locator('#close-trailer').click();
  await page.locator('.showtime').last().click();
  await page.locator('#seat-number').waitFor();
  assert.equal(new URL(page.url()).searchParams.get('film'), 'logan');
  assert.equal(await page.locator('#seat-number option[value]:not([value=""])').count(), 168);
  await go('movies.html');
  await page.locator('.filters-toggle').click();
  for (const [query, count] of [
    ['X Men', 14],
    ['x-men', 14],
    ['Fantastic 4', 4],
    ['Avengers', 6],
    ['Marvel', 56],
    ['Iron Man', 3],
    ['rrr', 0],
    ['', 30],
  ]) {
    await page.locator('#query').fill(query);
    assert.equal(await cards.count(), count, query);
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed Marvel collection, series, mobile layout, filters, search, upcoming, trailer and seat selection route.',
  );
} finally {
  await browser.close();
}
