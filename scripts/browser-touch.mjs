import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const screenshots = process.env.SCREENSHOTS_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });
const args = ['--disable-dev-shm-usage'];
if (process.env.SOFTWARE_WEBGL === '1') args.push('--enable-unsafe-swiftshader', '--use-angle=swiftshader');

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN, args });
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && /webgl|THREE/i.test(m.text())) errors.push(m.text());
  });
  await page.goto(new URL('booking.html', root).href);
  await page.waitForFunction(
    () => document.querySelector('#quality')?.options[0].textContent.includes('('),
    null,
    { timeout: 60000 },
  );
  await page.getByRole('button', { name: '3D View', exact: true }).tap();
  const canvas = page.locator('canvas');
  await canvas.waitFor();
  let rect = await canvas.boundingBox();
  const session = await context.newCDPSession(page);
  const point = (x, y, id) => ({
    x: Math.floor(rect.x + x * rect.width),
    y: Math.floor(rect.y + y * rect.height),
    id,
  });
  const touch = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  const image = () => canvas.screenshot({ timeout: 45000 });
  let before = await image();
  await touch('touchStart', [point(0.52, 0.45, 0)]);
  await touch('touchMove', [point(0.74, 0.49, 0)]);
  await touch('touchEnd', []);
  await page.waitForTimeout(1250);
  let after = await image();
  assert.ok(!before.equals(after), 'one-finger drag rotates the scene');
  before = after;
  await touch('touchStart', [point(0.4, 0.47, 0), point(0.6, 0.47, 1)]);
  await touch('touchMove', [point(0.29, 0.51, 0), point(0.73, 0.51, 1)]);
  await touch('touchEnd', []);
  await page.waitForTimeout(1250);
  after = await image();
  assert.ok(!before.equals(after), 'two-finger gesture updates framing');
  await page.locator('#find-seat').tap();
  const picker = page.locator('#seat-number');
  const id = await picker.locator('option:enabled:not([value=""])').first().getAttribute('value');
  await picker.selectOption(id);
  await page.locator('#add-seat').tap();
  await page.locator('#done-picker').tap();
  await page.locator('[data-preview=' + id + ']').tap();
  await page.locator('#seat-camera').waitFor();
  await page.waitForFunction(
    () => document.querySelector('canvas').getAttribute('aria-busy') === 'false',
    null,
    { timeout: 45000 },
  );
  rect = await canvas.boundingBox();
  const arrival = await image();
  await touch('touchStart', [point(0.6, 0.48, 0)]);
  await touch('touchMove', [point(0.39, 0.52, 0)]);
  await touch('touchEnd', []);
  await page.waitForTimeout(800);
  assert.ok(!arrival.equals(await image()), 'one-finger drag looks around from the seat');
  await page.locator('#return-view').tap();
  await page.waitForTimeout(1750);
  await page.getByRole('button', { name: 'Overhead', exact: true }).tap();
  await page.waitForTimeout(1250);
  if (screenshots)
    await page.locator('#viewer').screenshot({ path: `${screenshots}/overhead-mobile.png`, timeout: 45000 });
  await page.locator('.graphics-picker summary').tap();
  for (const quality of ['Medium', 'High', 'Ultra', 'Low']) {
    await page.locator('#quality').selectOption(quality);
    await page.waitForTimeout(450);
    await image();
    console.log('Rendered', quality);
  }
  await page.locator('.graphics-picker summary').tap();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Overhead', exact: true }).tap();
  if (screenshots)
    await page.locator('#viewer').screenshot({ path: `${screenshots}/overhead-desktop.png`, timeout: 50000 });
  assert.deepEqual(errors, []);
  console.log(
    'Passed mobile one-finger orbit, two-finger pinch/pan, animated seat flight, seated look, home, overhead, all quality profiles.',
  );
} finally {
  await browser.close();
}
