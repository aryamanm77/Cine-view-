import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const screenshots = process.env.SCREENSHOTS_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: process.env.SOFTWARE_WEBGL === '1' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [],
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: 'reduce',
});
page.setDefaultTimeout(60000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const get = (s) => page.locator(s);
const shot = async (name) => {
  if (screenshots) await page.screenshot({ path: screenshots + '/' + name + '.png' });
};
try {
  await page.goto(new URL('booking.html', root).href);
  await get('#canvas-loading').waitFor({ state: 'hidden' });
  await get('#find-seat').tap();
  await get('[data-mode-group=yes]').tap();
  await get('#party-tier').selectOption('Gold');
  await get('#party-count').selectOption('3');
  const result = get('#party-result strong span');
  const seats = await result.allTextContents();
  assert.equal(seats.length, 3);
  assert.match(await get('#party-add').innerText(), /₹780/);
  await get('#party-next').tap();
  assert.notDeepEqual(await result.allTextContents(), seats);
  await get('#party-prev').tap();
  assert.deepEqual(await result.allTextContents(), seats);
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    assert.ok(await get('#seat-number-picker').evaluate((node) => node.scrollWidth <= node.clientWidth));
    await shot('together' + width);
  }
  await get('#party-preview').tap();
  assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + seats[1]);
  assert.equal(await get('#seat-count').innerText(), '0');
  assert.equal(await get('#add-preview').innerText(), 'Add 3 seats');
  await shot('group-preview');
  await get('#add-preview').tap();
  assert.equal(await get('#seat-count').innerText(), '3');
  await get('#return-view').tap();
  for (const id of seats) await get('[data-remove=' + id + ']').tap();
  await get('[data-tier=Gold]').tap();
  await get('[data-mode-group=yes]').tap();
  assert.deepEqual(await result.allTextContents(), seats);
  await get('#party-add').tap();
  assert.equal(await get('#seat-count').innerText(), '3');
  assert.equal(await get('#total').innerText(), '₹780');
  await page.waitForFunction(
    () => document.querySelectorAll('.seat-labels .in-cart:not(.dot):not([hidden])').length === 3,
  );
  await shot('group-cart');
  await get('[data-remove=' + seats[0] + ']').tap();
  await get('#confirm').tap();
  await get('.checkout-seats').waitFor();
  assert.equal(await get('.checkout-seats li').count(), 2);
  assert.match(await get('.checkout-total').innerText(), /₹520/);
  assert.deepEqual(errors, []);
  console.log(
    'Passed mobile group sizing, group navigation, live preview, batch selection, removal and checkout.',
  );
} finally {
  await browser.close();
}
