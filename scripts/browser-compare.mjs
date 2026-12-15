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
  await page.goto(root);
  await get('.hero-preview').tap();
  await get('#canvas-loading').waitFor({ state: 'hidden' });
  await get('#find-seat').tap();
  await get('#seat-row').selectOption('F');
  const ids = await get('#seat-number optgroup option:enabled').evaluateAll((options) =>
    options.map((o) => o.value),
  );
  await get('#seat-number').selectOption(ids[3]);
  await shot('finder');
  await get('#finder-preview').tap();
  await get('#trial').waitFor();
  assert.equal(await get('#seat-count').innerText(), '0');
  assert.ok(await get('#confirm').isDisabled());
  assert.equal(await page.evaluate(() => sessionStorage.getItem('cineview.draft.v1')), null);
  await get('#compare-next').tap();
  assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + ids[4]);
  await shot('compare');
  await get('#compare-prev').tap();
  await page.keyboard.press(']');
  assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + ids[4]);
  await get('#add-preview').tap();
  assert.equal(await get('#seat-count').textContent(), '1');
  assert.ok(await get('#trial').isHidden());
  assert.ok(await get('[data-preview="' + ids[4] + '"]').isVisible());
  await get('#compare-next').tap();
  assert.equal(await get('#seat-count').textContent(), '1');
  await get('#add-preview').tap();
  assert.equal(await get('#total').textContent(), '₹520');
  await get('#compare-prev').tap();
  await get('#compare-prev').tap();
  assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + ids[3]);
  await shot('cart');
  for (const [width, height] of [
    [320, 568],
    [375, 812],
    [568, 320],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const bad = await page.evaluate(() =>
      [
        '#compare-prev',
        '#compare-next',
        '#return-view',
        '#fullscreen',
        '#add-preview',
        '#confirm',
        '#lights-toggle',
      ].filter((s) => {
        const r = document.querySelector(s).getBoundingClientRect();
        return (
          r.left < -0.5 ||
          r.right > innerWidth + 0.5 ||
          r.height < 43.9 ||
          r.width < 43.9 ||
          r.bottom > innerHeight + 1
        );
      }),
    );
    if (bad.length || width === 320 || width === 1440) await shot('review-' + width);
    assert.deepEqual(bad, [], width + 'px control fit');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await get('#return-view').click();
  await get('[data-mode=overhead]').click();
  const canvas = get('canvas');
  let tried = false;
  for (const x of [0.45, 0.49, 0.51, 0.54, 0.56, 0.42, 0.58, 0.38]) {
    const size = await canvas.boundingBox();
    await canvas.click({ position: { x: Math.round(x * size.width), y: Math.round(0.49 * size.height) } });
    if (await get('#try-seat').isVisible()) {
      const id = await get('#inspection strong').innerText();
      await get('#try-seat').click();
      assert.equal(await get('#preview-seat strong').textContent(), 'Seat ' + id);
      assert.equal(await get('#seat-count').textContent(), '2');
      await get('#return-view').click();
      assert.equal(await get('[data-mode=overhead]').getAttribute('aria-pressed'), 'true');
      tried = true;
      break;
    }
  }
  assert.ok(tried, 'Inspect a seat from the live overhead view');
  assert.deepEqual(errors, []);
  console.log(
    'Passed unselected preview, directional comparison, keyboard, explicit add, totals, overhead return and toolbar fit.',
  );
} finally {
  await browser.close();
}
