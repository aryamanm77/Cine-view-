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
  await shot('rows');
  for (const [width, height] of [
    [320, 568],
    [375, 812],
    [844, 390],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    assert.equal(await get('#row-directory button').count(), 12);
    assert.ok(
      await get('#row-directory button').evaluateAll((buttons) =>
        buttons.every((b) => b.offsetWidth >= 44 && b.offsetHeight >= 44),
      ),
    );
    assert.ok(await get('#seat-number-picker').evaluate((el) => el.scrollWidth <= el.clientWidth));
    if (width === 320) await shot('rows320');
  }
  await get('[data-row=F]').tap();
  assert.equal(await get('#seat-row').inputValue(), 'F');
  const quick = get('[data-quick].available').first();
  const quickId = await quick.getAttribute('data-quick');
  await quick.tap();
  assert.equal(await get('#seat-count').innerText(), '1');
  assert.equal(await get('#finder-preview').innerText(), 'Preview seat ' + quickId);
  await get('[data-quick="' + quickId + '"]').tap();
  assert.equal(await get('#seat-count').innerText(), '0');
  await get('[data-intent=preview]').tap();
  await shot('quick-preview');
  const draft = await page.evaluate(() => sessionStorage.getItem('cineview.draft.v1'));
  await get('[data-quick="' + quickId + '"]').tap();
  assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + quickId);
  assert.equal(await get('#seat-count').innerText(), '0');
  await get('#sightline').waitFor();
  assert.match(await get('#sightline').innerText(), /m to screen/);
  await get('#lights-toggle').tap();
  assert.ok(await get('#sightline').isHidden());
  await get('#return-view').tap();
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
  assert.equal(await page.evaluate(() => sessionStorage.getItem('cineview.draft.v1')), draft);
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
  await get('#return-view').tap();
  await get('#find-seat').tap();
  await get('#seat-row').selectOption('F');
  await get('#seat-number').selectOption(ids[3]);
  await get('#add-seat').tap();
  assert.equal(await get('#seat-number').inputValue(), ids[3]);
  assert.ok(await get('#add-seat').isDisabled());
  assert.equal(await get('#finder-preview').innerText(), 'Preview seat ' + ids[3]);
  const selectedDraft = await page.evaluate(() => sessionStorage.getItem('cineview.draft.v1'));
  await shot('finder-selected');
  await get('#finder-preview').tap();
  assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + ids[3]);
  assert.ok(await get('#trial').isHidden());
  assert.equal(await get('#total').textContent(), '₹780');
  await get('[data-preview="' + ids[4] + '"]').tap();
  assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + ids[4]);
  assert.equal(await page.evaluate(() => sessionStorage.getItem('cineview.draft.v1')), selectedDraft);
  await get('[data-remove="' + ids[3] + '"]').tap();
  await get('#compare-prev').tap();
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
    const position = { x: Math.round(x * size.width), y: Math.round(0.49 * size.height) };
    await canvas.click({ position });
    if (await get('#try-seat').isVisible() && await get('#accept-seat').isEnabled()) {
      const id = await get('#inspection strong').innerText();
      await get('#try-seat').click();
      assert.equal(await get('#preview-seat strong').textContent(), 'Seat ' + id);
      assert.equal(await get('#seat-count').textContent(), '2');
      await get('#return-view').click();
      assert.equal(await get('[data-mode=overhead]').getAttribute('aria-pressed'), 'true');
      await canvas.click({ position });
      assert.equal(await get('#inspection strong').innerText(), id);
      assert.equal(await get('#accept-seat').innerText(), 'Add ' + id);
      await get('#accept-seat').click();
      assert.equal(await get('#inspection strong').innerText(), id);
      assert.equal(await get('#seat-count').innerText(), '3');
      assert.ok(await get('#accept-seat').isHidden());
      assert.equal(await get('#try-seat').getAttribute('aria-label'), 'Preview seat ' + id);
      assert.equal(await get('#try-seat').innerText(), 'Preview ' + id);
      assert.equal(await get('#try-seat').evaluate((button) => button === document.activeElement), true);
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        const button = await get('#try-seat').boundingBox();
        assert.ok(button && button.height >= 44 && button.x >= 0 && button.x + button.width <= width);
        assert.ok(button.y + button.height <= 844, 'preview remains on screen after adding');
        await shot('after-add-' + width);
      }
      await get('#try-seat').tap();
      assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + id);
      assert.equal(await get('#seat-count').innerText(), '3');
      tried = true;
      break;
    }
  }
  assert.ok(tried, 'Inspect a seat from the live overhead view');
  await get('#return-view').tap();
  await page.setViewportSize({ width: 393, height: 768 });
  await get('[data-mode=overview]').tap();
  await page.waitForFunction(() => document.querySelector('canvas')?.getAttribute('aria-busy') === 'false');
  let tapped;
  for (const [x, y] of [[0.44, 0.68], [0.5, 0.7], [0.45, 0.63], [0.53, 0.6], [0.45, 0.57], [0.4, 0.65], [0.51, 0.8]]) {
    const { width, height } = await canvas.boundingBox();
    await canvas.tap({ position: { x: width * x, y: height * y } });
    if (await get('#accept-seat').isVisible() && await get('#accept-seat').isEnabled()) {
      tapped = await get('#inspection strong').innerText();
      break;
    }
  }
  assert.ok(tapped, 'Pick an available chair by tapping the 3D perspective view');
  const inStage = () => get('#inspect').evaluate((panel) => {
    const bounds = panel.getBoundingClientRect();
    const stage = document.querySelector('#viewport').getBoundingClientRect();
    return bounds.width > 0 && bounds.height > 0 && bounds.top >= stage.top && bounds.bottom <= stage.bottom;
  });
  assert.ok(await inStage(), 'Add is visible inside the 3D viewer');
  await shot('mobile-3d-add');
  await get('#accept-seat').tap();
  assert.ok(await inStage(), 'Preview stays inside the 3D viewer after adding');
  assert.equal(await get('#try-seat').innerText(), 'Preview ' + tapped);
  await shot('mobile-3d-preview');
  await get('#try-seat').tap();
  assert.equal(await get('#preview-seat strong').innerText(), 'Seat ' + tapped);
  assert.deepEqual(errors, []);
  console.log(
    'Passed selected and unselected previews from the finder, cart and live view, plus comparison, totals and toolbar fit.',
  );
} finally {
  await browser.close();
}
