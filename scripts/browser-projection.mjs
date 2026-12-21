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
const playerPath = 'https://www.youtube-nocookie.com/embed/lNaSdnz2I8g?*';
const button = page.locator('#trailer-toggle');
const soundButton = page.getByRole('button', { name: 'Trailer sound', exact: true });
const projection = page.locator('.projection-surface iframe');
let providerFailed = false;
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));

// Use a deterministic frame from the player origin so geometry and playback
// state can be exercised independently of third-party streaming restrictions.
await page.route(playerPath, (route) =>
  route.fulfill({
    contentType: 'text/html',
    body: `<body style="margin:0;background:#17f808"><script>
    addEventListener('message', (event) => {
      const { func } = JSON.parse(event.data);
      if (func === 'unMute' || func === 'mute') {
        document.body.dataset.audioCommand = func;
        parent.postMessage(JSON.stringify({ event:'infoDelivery', info:{ muted: func === 'mute' } }), event.origin);
        return;
      }
      parent.postMessage(JSON.stringify({event:${JSON.stringify(providerFailed ? 'onError' : 'onStateChange')},info:${providerFailed ? 5 : 1}}), event.origin);
    });
  </script></body>`,
  }),
);

async function assertProjectedPixels() {
  const rendered = await page.locator('#viewport').screenshot({ timeout: 50000 });
  const { green, roomBrightness } = await page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, image.width, image.height);
    let green = 0;
    let roomBrightness = 0;
    for (let index = 0; index < data.length; index += 4) {
      if (data[index] < 45 && data[index + 1] > 220 && data[index + 2] < 45) green++;
      else roomBrightness += data[index] + data[index + 1] + data[index + 2];
    }
    return { green, roomBrightness };
  }, rendered.toString('base64'));
  assert.ok(green > 2400, `The actual auditorium screen should show the embedded frame (${green} pixels)`);
  return roomBrightness;
}

try {
  await page.goto(new URL('booking.html?film=ramayana', root).href);
  await button.waitFor({ timeout: 60000 });
  assert.equal(await button.getAttribute('aria-pressed'), 'false');
  assert.ok(await soundButton.isDisabled());
  assert.equal(await projection.count(), 0);
  await button.click();
  await page.waitForFunction(() => document.querySelector('#trailer-toggle')?.dataset.state === 'playing');
  assert.equal(await soundButton.getAttribute('aria-pressed'), 'false');
  const playerOptions = new URL(await projection.getAttribute('src')).searchParams;
  for (const [option, value] of Object.entries({ mute: '1', controls: '0', disablekb: '1', fs: '0' })) {
    assert.equal(playerOptions.get(option), value);
  }
  assert.equal(await projection.evaluate((frame) => getComputedStyle(frame).pointerEvents), 'none');
  const player = page.frameLocator('.projection-surface iframe');
  await soundButton.click();
  await player.locator('body[data-audio-command="unMute"]').waitFor();
  assert.equal(await soundButton.getAttribute('aria-pressed'), 'true');
  await assertProjectedPixels();
  await projection.evaluate((frame) => {
    frame.dataset.continuity = 'original';
  });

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
  assert.equal(await projection.getAttribute('data-continuity'), 'original');
  assert.match(await page.locator('#preview-seat').innerText(), /₹/);
  assert.equal(await soundButton.getAttribute('aria-pressed'), 'true');
  await soundButton.click();
  await player.locator('body[data-audio-command="mute"]').waitFor();
  assert.equal(await soundButton.getAttribute('aria-pressed'), 'false');
  const lightsOnBrightness = await assertProjectedPixels();
  const lights = page.locator('#lights-toggle');
  await page.getByRole('button', { name: 'Turn lights off' }).click();
  assert.equal(await lights.innerText(), 'Turn lights on');
  const lightsOffBrightness = await assertProjectedPixels();
  assert.ok(lightsOffBrightness < lightsOnBrightness * 0.85, 'The rendered room should dim visibly');
  assert.equal(await projection.getAttribute('data-continuity'), 'original');
  await lights.click();
  assert.equal(await lights.innerText(), 'Turn lights off');
  assert.ok((await assertProjectedPixels()) > lightsOffBrightness * 1.1, 'Lighting should be restored');
  if (screenshots)
    await page.locator('#viewer').screenshot({ path: `${screenshots}/projection-fixture.png` });
  await button.click();
  await projection.waitFor({ state: 'detached' });
  assert.ok(await soundButton.isDisabled());

  providerFailed = true;
  await button.click();
  await page.locator('#trailer-availability').waitFor();
  assert.match(await page.locator('#trailer-availability a').getAttribute('href'), /lNaSdnz2I8g/);
  assert.equal(await button.getAttribute('aria-pressed'), 'false');
  assert.equal(await projection.count(), 0);
  await page.setViewportSize({ width: 320, height: 800 });
  await lights.click();
  const lightButtonBox = await lights.boundingBox();
  assert.ok(lightButtonBox.height >= 44);
  assert.ok(lightButtonBox.x >= 0 && lightButtonBox.x + lightButtonBox.width <= 320);
  await page.locator('#return-view').click();
  assert.ok(await lights.isHidden());
  await page.locator('[data-preview]').first().click();
  assert.equal(await lights.innerText(), 'Turn lights off');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(pageErrors, []);
  console.log(
    'Passed depth-aligned trailer rendering, player continuity between cameras, INR seat selection, reduced-motion autoplay control, trailer sound, and unavailable-stream fallback.',
  );
} finally {
  await browser.close();
}
