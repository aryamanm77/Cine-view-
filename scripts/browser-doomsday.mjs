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
await page.route('**/*', (route) =>
  new URL(route.request().url()).origin === new URL(root).origin ? route.continue() : route.abort(),
);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const get = (s) => page.locator(s);
const visit = (path) => page.goto(new URL(path, root).href, { waitUntil: 'domcontentloaded' });
const dialog = get('.doom-effect');
const close = get('[data-close]');
const launch = get('#play-effect');
const reveal = get('.doom-reveal');
try {
  // Simulate a browser that already watched the earlier edition.
  await page.addInitScript(() => {
    if (sessionStorage.getItem('doom-test-seeded')) return;
    localStorage.setItem('cineview.doomsday.seen', '1');
    sessionStorage.setItem('doom-test-seeded', '1');
  });
  await visit('');
  await dialog.waitFor();
  assert.equal(await get('.doom-clock').count(), 0);
  assert.equal(await get('[data-skip]').isVisible(), true);
  assert.ok(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth));
  // Read the complete reveal state in one browser callback so the automatic
  // dismissal cannot remove the title between separate assertions.
  const firstReveal = await page.waitForFunction(
    () => {
      const effect = document.querySelector('.doom-effect[open]');
      const title = effect?.querySelector('.doom-reveal:not([hidden])');
      if (!title) return null;
      return {
        title: title.textContent,
        drawn: effect.querySelector('.doom-collision').width > 300,
        extraActions: effect.querySelectorAll('[data-replay], [data-shows]').length,
      };
    },
    null,
    { timeout: 16000 },
  );
  assert.deepEqual(await firstReveal.jsonValue(), {
    title: 'DOOMSDAY IS HERE',
    drawn: true,
    extraActions: 0,
  });
  await dialog.waitFor({ state: 'detached', timeout: 8000 });
  await get('[data-direction="1"]').tap();
  await get('[data-direction="-1"]').tap();
  assert.equal(await dialog.count(), 0);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await launch.waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem('cineview.doomsday.seen')), '2');
  assert.equal(await dialog.count(), 0);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    for (const scroll of [0, 1000]) {
      await page.evaluate((scroll) => window.scrollTo(0, scroll), scroll);
      assert.ok(
        await launch.evaluate((button) => {
          const bounds = button.getBoundingClientRect();
          const nav = document.querySelector('.site-nav');
          const base =
            getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : innerHeight;
          const center = bounds.left + bounds.width / 2;
          const hit = document.elementFromPoint(center, bounds.top + bounds.height / 2);
          return (
            Math.abs(center - innerWidth / 2) < 1 &&
            Math.abs(base - bounds.bottom - 12) < 1 &&
            bounds.height >= 44 &&
            button.contains(hit)
          );
        }),
        'Doom button must float at the bottom center at ' + width + 'x' + height,
      );
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const badge = launch.locator('img');
  assert.equal(await badge.evaluate((img) => getComputedStyle(img).animationName), 'doom-badge-float');
  await page.setViewportSize({ width: 844, height: 390 });
  await launch.tap();
  await get('[data-skip]').tap();
  await reveal.waitFor();
  await close.tap();
  await dialog.waitFor({ state: 'detached' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Freeze JavaScript timers for the layout checks. On a busy CI worker,
  // the title can otherwise dismiss between the visibility and size checks.
  const layoutTime = new Date();
  await page.clock.install({ time: layoutTime });
  await page.clock.pauseAt(new Date(layoutTime.getTime() + 60000));
  await visit('index.html');
  assert.equal(await badge.evaluate((img) => getComputedStyle(img).animationName), 'none');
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
    await launch.focus();
    await page.keyboard.press('Enter');
    await reveal.waitFor();
    const end = await reveal.boundingBox();
    assert.ok(
      end.x >= 0 && end.x + end.width <= width && end.y >= 0 && end.y + end.height <= height,
      'Reveal does not fit ' + width + 'x' + height,
    );
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'detached' });
  }
  for (const path of ['movies.html', 'index.html?query=iron', 'index.html#lineup']) {
    await visit(path);
    await get('.poster-card').first().waitFor();
    assert.equal(await dialog.count(), 0);
  }
  await visit('');
  await get('[data-direction="1"]').click();
  assert.notEqual(await get('.hero').getAttribute('data-film'), 'avengers-doomsday-english');
  await launch.click();
  await reveal.waitFor();
  await page.clock.runFor(2600);
  await dialog.waitFor({ state: 'detached', timeout: 8000 });
  assert.deepEqual(errors, []);
  console.log(
    'Passed Doomsday autoplay for returning viewers on the new edition, manual launch after reload, automatic dismissal, icon motion, skip, keyboard, reduced motion, rotation and layout.',
  );
} finally {
  await browser.close();
}
