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
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (msg) => {
  if (msg.type() === 'error' && /webgl|THREE/i.test(msg.text())) errors.push(msg.text());
});
const wait3d = () =>
  page.waitForFunction(() => document.querySelector('#quality')?.options[0].textContent.includes('('), null, {
    timeout: 60000,
  });
const view = (mode) => page.getByRole('button', { name: mode, exact: true });
const shot = (name) =>
  screenshots && page.locator('#viewer').screenshot({ path: `${screenshots}/${name}.png`, timeout: 50000 });
const fps = async (label) => {
  await page.locator('#measure').click();
  await page.waitForFunction(() => document.querySelector('#metrics').textContent.includes('FPS'), null, {
    timeout: 50000,
  });
  console.log(`${label}: ${await page.locator('#metrics').innerText()}`);
};
try {
  await page.goto(new URL('booking.html', root).href);
  await wait3d();
  await shot('overview');
  const canvas = page.locator('canvas');
  const size = await canvas.boundingBox();
  for (const [x, y] of [
    [0.47, 0.71],
    [0.51, 0.67],
    [0.56, 0.65],
    [0.48, 0.52],
    [0.54, 0.6],
    [0.53, 0.82],
    [0.47, 0.88],
    [0.51, 0.9],
    [0.55, 0.86],
    [0.46, 0.77],
    [0.55, 0.78],
  ]) {
    await canvas.click({ position: { x: Math.round(size.width * x), y: Math.round(size.height * y) } });
    assert.equal(await page.locator('#seat-count').textContent(), '0', 'Inspection must not add a seat');
    const add = page.locator('#accept-seat');
    if ((await add.isVisible()) && (await add.isEnabled())) {
      const id = await page.locator('#inspection strong').innerText();
      await add.click();
      assert.ok(await page.locator('[data-preview="' + id + '"]').isVisible());
      break;
    }
  }
  assert.equal(
    await page.locator('#seat-count').textContent(),
    '1',
    'Confirming a chair must select that chair',
  );
  assert.ok(await page.locator('#seat-camera').isHidden());
  await page.locator('[data-preview]').first().click();
  await page.locator('#seat-camera').waitFor();
  const raycastSeat = await page.locator('#preview-seat strong').innerText();

  const candidates = new Map([
    ['front', ['A7', 'A8', 'A6', 'A9']],
    ['middle', ['F7', 'F8', 'F9', 'F6']],
    ['rear', ['L7', 'L8', 'L9', 'L6']],
    ['corner', ['L14', 'L13', 'K14', 'K13']],
  ]);
  const picker = page.locator('#seat-number');
  for (const [name, list] of candidates) {
    await page.locator('#find-seat').click();
    const available = await picker
      .locator('option:enabled')
      .evaluateAll((options) => options.map((option) => option.value));
    const id = list.find((seat) => available.includes(seat));
    assert.ok(id, `Available ${name} seat`);
    await picker.selectOption(id);
    await page.locator('#add-seat').click();
    await page.locator('#done-picker').click();
    const previewButton = page.getByRole('button', { name: `Preview seat ${id}`, exact: true });
    assert.match(await previewButton.innerText(), /Preview/);
    await previewButton.click();
    assert.equal(await previewButton.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#preview-seat strong').innerText(), `Seat ${id}`);
    await shot(name);
    await page.locator('#return-view').click();
  }
  await page.locator('[data-preview]').first().click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Home');
  assert.ok(await page.locator('#seat-camera').isHidden());
  await view('Overhead').click();
  await shot('overhead');
  await page.locator('.graphics-picker summary').click();
  await fps('Desktop viewport, 1440×1000');
  await page.setViewportSize({ width: 390, height: 844 });
  await fps('Mobile-sized viewport, 390×844');
  await page.locator('.graphics-picker summary').click();
  await view('3D View').click();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await shot('mobile');
  await page.locator('#fullscreen').click();
  assert.ok(
    await page.evaluate(
      () =>
        Boolean(document.fullscreenElement) ||
        document.querySelector('#viewer').classList.contains('is-expanded'),
    ),
  );
  await page.locator('#fullscreen').click();

  const contextLossSupported = await canvas.evaluate((element) => {
    const extension = element.getContext('webgl2')?.getExtension('WEBGL_lose_context');
    if (!extension) return false;
    extension.loseContext();
    setTimeout(() => extension.restoreContext(), 1600);
    return true;
  });
  if (contextLossSupported) {
    await page.waitForFunction(() => document.querySelector('#progress').textContent.includes('interrupted'));
    assert.ok(await page.locator('#seat-number').isVisible());
    await page.waitForFunction(
      () => document.querySelector('#seat-notice').textContent.includes('recovered'),
      null,
      { timeout: 50000 },
    );
    await view('3D View').click();
    assert.ok(await canvas.isVisible());
    console.log('WebGL context loss, seat-number fallback and recovery passed.');
  } else console.log('Context-loss simulation extension unavailable.');
  assert.deepEqual(errors, []);
  console.log(
    `Passed live raycasting (${raycastSeat}), four seat viewpoints, keyboard look/reset, overhead, mobile resizing and fullscreen.`,
  );
} finally {
  await browser.close();
}
