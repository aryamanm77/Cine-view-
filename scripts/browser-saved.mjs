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
const get = (s) => page.locator(s);
const saved = '[data-status=saved]';
const mark = '[data-save=ramayana]';
try {
  await page.goto(root);
  await get(mark).tap();
  await get(saved + ' svg').tap();
  assert.equal(await get('.poster-card').count(), 1);
  await page.reload();
  await get('.poster-card').first().waitFor();
  assert.equal(await get(mark).getAttribute('aria-pressed'), 'true');
  await get('.poster-image').tap();
  assert.equal(await get(mark).innerText(), 'Saved');
  await get(mark).tap();
  await page.goto(new URL('movies.html?status=saved', root).href);
  await get('.empty-state button').tap();
  await get(mark).tap();
  await get(saved).tap();
  await get(mark).focus();
  await page.keyboard.press('Enter');
  assert.ok(await get(saved).evaluate((button) => button === document.activeElement));
  await get('.empty-state button').tap();
  await get(mark).tap();
  await page.evaluate(() => {
    localStorage.removeItem('cineview.saved.v1');
    dispatchEvent(new StorageEvent('storage', { key: 'cineview.saved.v1' }));
  });
  assert.equal(await get(mark).getAttribute('aria-pressed'), 'false');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Denied', 'SecurityError');
    };
  });
  await get(mark).tap();
  assert.match(await get('.save-notice').innerText(), /Allow browser storage/);
  assert.equal(await get(mark).getAttribute('aria-pressed'), 'false');
  await page.goto(new URL('booking.html', root).href);
  await get('#fallback-fields [data-mode-group=yes]').tap();
  assert.ok(await get('#choose-seat-number').isHidden());
  assert.ok(await get('#party-preview').isHidden());
  await get('#party-tier').selectOption('Premium');
  await get('#party-count').selectOption('2');
  await get('#party-add').tap();
  assert.equal(await get('#total').innerText(), '₹760');
  await page.reload();
  await get('#fallback-fields [data-mode-group=yes]').tap();
  await get('#party-add').tap();
  assert.equal(await get('#seat-count').innerText(), '4');
  await get('[data-mode-group=no]').tap();
  await get('#seat-row').selectOption('A');
  await get('[data-quick].available').first().tap();
  assert.equal(await get('#seat-count').innerText(), '5');
  const urls = [];
  page.on('request', (r) => urls.push(r.url()));
  await page.goto(new URL('ticket.html', root).href);
  await get('.flow-empty').waitFor();
  assert.ok(!urls.some((url) => url.match(/browser-[^/]+\.js$/)));
  assert.deepEqual(errors, []);
  console.log(
    'Passed saved movies, details sync, storage events and denial, keyboard removal, group fallback, draft restore and QR deferral.',
  );
} finally {
  await browser.close();
}
