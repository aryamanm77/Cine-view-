import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const screenshots = process.env.SCREENSHOTS_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: ['--disable-dev-shm-usage', '--disable-webgl'],
});
try {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [430, 932],
    [844, 390],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true });
    await page.goto(new URL('booking.html?film=ramayana', root).href, { waitUntil: 'domcontentloaded' });
    const picker = page.locator('#seat-number');
    await picker.waitFor();
    assert.equal(await page.getByRole('button', { name: 'Seat Map', exact: true }).count(), 0);
    await page.locator('#seat-row').selectOption('L');
    assert.equal(await picker.locator('optgroup option').count(), 14);
    assert.equal(await picker.locator('optgroup option:not([value^=L])').count(), 0);
    await page.locator('#seat-row').selectOption('');
    const premium = picker.locator('optgroup').last();
    assert.match(await premium.getAttribute('label'), /Premium · Rows I–L · ₹380/);
    const ids = await premium
      .locator('option:enabled')
      .evaluateAll((options) => [options[0].value, options[1].value, options.at(-1).value]);
    const target = await picker.boundingBox();
    assert.ok(target.width >= 44 && target.height >= 44);
    for (const id of ids) {
      await picker.selectOption(id);
      await page.locator('#add-seat').tap();
      assert.equal(await picker.locator(`option[value="${id}"]`).evaluate((option) => option.disabled), true);
    }
    assert.equal(await page.locator('#seat-count').textContent(), '3');
    assert.equal(await page.locator('#picked-seats button').count(), 3);
    assert.match(await page.locator('#total').textContent(), /₹1,140/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (width <= 760) {
      const cart = await page.locator('#booking-cart').boundingBox();
      assert.ok(cart.y >= 0 && cart.y + cart.height <= height + 1);
    }
    if (screenshots && width === 390) await page.screenshot({ path: `${screenshots}/premium-mobile.png` });
    await page.getByRole('button', { name: `Remove seat ${ids[1]}`, exact: true }).tap();
    assert.equal(await page.locator('#seat-count').textContent(), '2');
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('#picked-seats button').count(), 2);
    await page.getByRole('button', { name: 'Confirm booking' }).tap();
    await page.locator('.checkout-total').waitFor();
    assert.match(await page.locator('.checkout-total').textContent(), /₹760/);
    console.log(
      `Passed seat-number selection, multi-seat cart, touch targets, and checkout at ${width}×${height}`,
    );
    await page.close();
  }
} finally {
  await browser.close();
}
