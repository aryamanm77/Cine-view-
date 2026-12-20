import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: ['--disable-webgl'],
});
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'no-preference',
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const get = (s) => page.locator(s);
const open = get('#play-effect');
const dialog = get('.doom-effect');
const close = get('[data-close]');
const replay = get('[data-replay]');
try {
  await page.goto(root, { waitUntil: 'domcontentloaded' });
  await open.waitFor();
  assert.equal(await dialog.count(), 0);
  await get('[data-direction="1"]').tap();
  assert.equal(await open.isVisible(), false);
  await get('[data-direction="-1"]').tap();
  await open.tap();
  await dialog.waitFor();
  assert.ok(await get('[data-skip]').isVisible());
  await replay.waitFor({ timeout: 16000 });
  assert.equal(await get('.doom-reveal').textContent(), 'DOOMSDAY IS HERE');
  await replay.tap();
  await page.setViewportSize({ width: 844, height: 390 });
  await get('[data-skip]').tap();
  await replay.waitFor();
  await close.tap();
  await dialog.waitFor({ state: 'detached' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open.focus();
  await page.keyboard.press('Enter');
  await replay.waitFor();
  assert.equal(await replay.innerText(), 'Play animation');
  for (const [width, height] of [
    [320, 568],
    [375, 812],
    [390, 844],
    [568, 320],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    assert.ok(
      await dialog.evaluate((el) => {
        const end = el.querySelector('h2').getBoundingClientRect();
        const bottom = el.querySelector('.doom-actions').getBoundingClientRect();
        return (
          end.left >= 0 &&
          end.right <= innerWidth &&
          end.bottom < bottom.top &&
          bottom.bottom <= innerHeight &&
          el.scrollWidth <= innerWidth
        );
      }),
      'Effect does not fit ' + width + 'x' + height,
    );
  }
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  assert.equal(await open.evaluate((el) => el === document.activeElement), true);
  await open.click();
  await get('[data-shows]').click();
  await get('.showtime').first().waitFor();
  assert.equal(new URL(page.url()).searchParams.get('film'), 'avengers-doomsday-english');
  assert.deepEqual(errors, []);
  console.log(
    'Passed Doomsday playback, replay, skip, focus return, keyboard, reduced motion, rotation, layout and showtimes.',
  );
} finally {
  await browser.close();
}
