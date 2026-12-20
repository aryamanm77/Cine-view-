import assert from 'node:assert/strict';

const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: ['--disable-webgl'],
});
const page = await browser.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
try {
  await page.goto(root, { waitUntil: 'domcontentloaded' });
  await page.locator('.doom-effect [data-close]').tap();
  const selected = page.locator('.hero-dot[aria-pressed=true]');
  await selected.focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await selected.getAttribute('data-slide'), '1');
  assert.match(await page.locator('.hero-copy h1').textContent(), /Ramayana/);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await selected.getAttribute('data-slide'), '0');
  await page.locator('.quick-search').click();
  const first = page.locator('.poster-card').first();
  const card = await first.elementHandle();
  const query = page.locator('#query');
  await query.fill('ramayana');
  assert.equal(await page.locator('.poster-card').count(), 1);
  assert.equal(await card.evaluate((el) => el.isConnected), true);
  await page.reload();
  assert.equal(await query.inputValue(), 'ramayana');
  await page.locator('#clear-filters').click();
  assert.equal(await page.locator('.poster-card').count(), 30);
  await first.locator('.poster-image').click();
  const date = page.locator('.date-list button').nth(3);
  await date.click();
  const chosenDate = await date.getAttribute('data-date');
  await page.locator('.showtime').first().click();
  await page.locator('#seat-number').waitFor();
  await page.locator('.booking-top a').click();
  assert.equal(await page.locator('[data-date][aria-pressed=true]').getAttribute('data-date'), chosenDate);
  await page.addInitScript(() => {
    for (const key of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, key, {
        get() {
          throw new DOMException('Disabled', 'SecurityError');
        },
      });
  });
  await page.goto(new URL('ticket.html', root).href);
  await page.locator('.flow-empty').waitFor();
  await page.goto(new URL('booking.html', root).href);
  await page.locator('#seat-number').waitFor();
  const picker = page.locator('#seat-number');
  assert.equal(await picker.locator('optgroup option').count(), 168);
  await picker.selectOption(await picker.locator('optgroup option:enabled').first().getAttribute('value'));
  await page.locator('#add-seat').click();
  await page.locator('#confirm').click();
  assert.ok(page.url().includes('booking.html'));
  assert.ok(await page.locator('#seat-notice').textContent());
  assert.deepEqual(errors, []);
  console.log('Passed poster reuse, filter reload and reset, date retention, and storage denial.');
} finally {
  await browser.close();
}
