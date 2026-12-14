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
  viewport: { width: 390, height: 800 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: 'reduce',
});
page.setDefaultTimeout(90000);
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const models = new Set();
page.on('request', (request) => {
  const name = new URL(request.url()).pathname.split('/').pop();
  if (name.endsWith('.glb')) models.add(name);
});
try {
  // Count submitted triangles per animation frame, including repeated instances.
  // The instrumentation lives in this browser context only.
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype;
    let frame, lastFrame;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) =>
      raf((time) => {
        frame = time;
        cb(time);
      });
    for (const key of ['drawElementsInstanced', 'drawArraysInstanced', 'drawElements', 'drawArrays']) {
      const original = proto[key];
      proto[key] = function (...args) {
        if (args[0] === this.TRIANGLES) {
          if (frame !== lastFrame || !window.lastDraw) {
            lastFrame = frame;
            window.lastDraw = { triangles: 0, calls: 0 };
          }
          window.lastDraw.calls++;
          const vertices = key.includes('Elements') ? args[1] : args[2];
          window.lastDraw.triangles += (vertices * (key.includes('Instanced') ? args.at(-1) : 1)) / 3;
        }
        return original.apply(this, args);
      };
    }
  });
  await page.goto(new URL('booking.html?film=ramayana', root).href);
  await page.locator('#canvas-loading').waitFor({ state: 'hidden' });
  const report = async (name) => {
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    if (screenshots) await page.screenshot({ path: screenshots + '/' + name + '.png' });
    const stats = await page.evaluate(() => window.lastDraw);
    assert.ok(stats.triangles > 0);
    console.log(name, stats);
  };
  await report('default');
  console.log('Initial GLBs', Array.from(models));
  await page.locator('#find-seat').click();
  for (const row of ['A', 'F', 'L']) {
    await page.locator('#seat-row').selectOption(row);
    if (row === 'F' && screenshots) await page.screenshot({ path: screenshots + '/picker.png' });
    await page.locator('[data-quick]:enabled').nth(5).click();
  }
  await page.locator('#done-picker').click();
  await report('selected');
  for (const row of ['A', 'F', 'L']) {
    await page.locator('[data-preview^=' + row + ']').click();
    await report(row);
  }
  await page.locator('#lights-toggle').click();
  await report('dark');
  await page.locator('#return-view').click();
  await page.locator('[data-mode=overhead]').click();
  await report('top');
  const graphics = page.locator('.graphics-picker summary');
  await graphics.click();
  await page.locator('#measure').click();
  await page.waitForFunction(() => document.querySelector('#metrics').textContent.includes('FPS'), null, {
    timeout: 90000,
  });
  console.log(await page.locator('#metrics').innerText());
  await graphics.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('[data-mode=overview]').click();
  await report('desktop');
  await page.locator('#find-seat').click();
  await page.locator('#seat-row').selectOption('L');
  await page.locator('[data-quick]:enabled').last().click();
  await page.locator('#done-picker').click();
  await page.locator('[data-preview]').last().click();
  await report('corner');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
