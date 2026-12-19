import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';

const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { chromium } = playwright.chromium ? playwright : playwright.default;
const root = process.env.CINEVIEW_URL || 'http://127.0.0.1:3000/';
const screenshots = process.env.SCREENSHOTS_DIR;
if (screenshots) await mkdir(screenshots, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: ['--disable-webgl', '--disable-dev-shm-usage'],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const navigate = (url) => page.goto(new URL(url, root).href);
const heading = (text) => page.getByRole('heading', { name: text, exact: true });
const screenshot = (name) =>
  screenshots && page.screenshot({ path: `${screenshots}/${name}.png`, fullPage: true });
try {
  await navigate('index.html');
  await page.locator('.hero-copy h1').waitFor();
  assert.match(await page.locator('.hero-copy h1').innerText(), /avengers: doomsday/i);
  const hero = page.locator('.hero');
  assert.equal(await hero.locator('.hero-dot').count(), 4);
  for (const link of await hero.locator('.hero-copy a').all()) {
    assert.equal(new URL(await link.getAttribute('href'), root).searchParams.get('film'), 'avengers-doomsday-english');
  }
  assert.equal(await page.locator('.poster-card').count(), 30);
  const names = await page.locator('.poster-card h3').allTextContents();
  assert.equal(new Set(names).size, 30);
  assert.ok(names.includes('Jailer 2') && names.includes('Mirzapur: The Movie') && names.includes('Peddi'));
  assert.ok(!names.includes('Lafange Ladke'));
  const labels = await page.locator('.poster-copy p').allTextContents();
  assert.equal(labels.length, 30);
  assert.ok(labels.every((label) => label.endsWith('2026')));
  await screenshot('home');
  await page.getByRole('button', { name: 'Next featured movie' }).click();
  await page.locator('.hero[data-film=ramayana]').waitFor();
  await page.getByRole('button', { name: 'Previous featured movie' }).click();
  for (const title of ['rrr', 'dangal', 'pushpa 2', 'jawan']) {
    await page.getByRole('searchbox').fill(title);
    assert.equal(await page.locator('.poster-card').count(), 0);
  }
  await page.getByRole('searchbox').fill('drishyam');
  assert.equal(await page.locator('.poster-card').count(), 1);
  await page.getByRole('searchbox').fill('');
  await page.getByRole('combobox', { name: 'Genre', exact: true }).selectOption('Epic');
  assert.deepEqual(await page.locator('.poster-card h3').allTextContents(), ['Ramayana']);
  await page.getByRole('combobox', { name: 'Genre', exact: true }).selectOption('');
  await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('Tamil');
  const tamil = await page.locator('.poster-card h3').allTextContents();
  assert.ok(['Ramayana', 'Jailer 2', 'Jana Nayagan'].every((title) => tamil.includes(title)));
  assert.ok(!tamil.includes('Mirzapur: The Movie'));
  await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('');
  await page.getByRole('button', { name: 'Coming soon' }).click();
  assert.ok((await page.locator('.poster-card').count()) >= 1);
  await navigate('movie-details.html?film=king');
  assert.equal(await page.locator('.showtime').count(), 0);

  await navigate('movie-details.html?film=last-horizon');
  await page.getByRole('button', { name: 'Watch teaser' }).click();
  await page.waitForFunction(() => document.querySelector('video').readyState >= 2);
  assert.ok(await page.locator('video').evaluate((video) => video.duration > 0 && !video.error));
  await page.getByRole('button', { name: 'Close teaser' }).click();
  await navigate('movie-details.html?film=ramayana');
  assert.match(await page.locator('.theatre-times').first().innerText(), /₹180/);
  await page.getByRole('button', { name: 'Watch trailer' }).click();
  assert.match(
    await page.locator('#trailer iframe').getAttribute('src'),
    /youtube-nocookie.com\/embed\/lNaSdnz2I8g/,
  );
  await page.getByRole('button', { name: 'Close trailer' }).click();
  const future = page.locator('.date-list button').nth(2);
  await future.click();
  const date = await future.getAttribute('data-date');
  await page.locator('.theatre-card').last().locator('.showtime').last().click();
  await page.locator('#seat-number').waitFor();
  assert.equal(await page.locator('#seat-number option[value]:not([value=""])').count(), 168);
  assert.equal(new URL(page.url()).searchParams.get('date'), date);
  assert.match(await page.locator('#progress').innerText(), /3D is unavailable/);
  assert.equal(await page.getByRole('button', { name: 'Seat Map', exact: true }).count(), 0);

  const ids = await page
    .locator('#seat-number optgroup')
    .first()
    .locator('option:enabled')
    .evaluateAll((options) => options.slice(0, 2).map((option) => option.value));
  const add = async (id) => {
    await page.locator('#seat-number').selectOption(id);
    await page.locator('#add-seat').focus();
    await page.keyboard.press('Enter');
  };
  for (const id of ids) await add(id);
  assert.equal(await page.locator('#seat-count').innerText(), '2');
  assert.match(await page.locator('#total').innerText(), /₹360/);
  await page.getByRole('button', { name: `Remove seat ${ids[1]}`, exact: true }).click();
  assert.equal(await page.locator('#seat-count').innerText(), '1');
  await add(ids[1]);
  const bookingUrl = page.url();
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#seat-count')?.textContent === '2');
  await page.getByRole('button', { name: 'Confirm booking' }).click();
  assert.match(await page.locator('.checkout-total').innerText(), /₹360/);
  // Write from a different browsing context to exercise a real storage event.
  const other = await context.newPage();
  await other.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
  await other.goto(root);
  const draft = await page.evaluate(() => JSON.parse(sessionStorage.getItem('cineview.draft.v1')));
  await other.evaluate(({ key, seats }) => {
    const [, , date, time] = key.split('|');
    const ticket = { id: 'CV-CONFLICT', showKey: key, date, time, seats: seats.slice(0, 1) };
    localStorage.setItem('cineview.bookings.v1', JSON.stringify([ticket]));
  }, draft);
  await page.locator('#pay:disabled').waitFor();
  assert.ok((await page.locator('#checkout-message').innerText()).includes(ids[0]));
  await other.evaluate(() => localStorage.removeItem('cineview.bookings.v1'));
  await page.locator('#pay:enabled').waitFor();
  await other.close();
  await page.getByLabel('Full name').fill('CineView Test');
  await page.getByLabel('Email address').fill('ticket@example.test');
  await page.getByText('Demo wallet', { exact: true }).click();
  await page.getByRole('button', { name: /Simulate payment/ }).click();
  await page.locator('#qr:not([hidden])').waitFor();
  assert.match(page.url(), /ticket\.html\?id=CV-[A-F0-9]+/);
  assert.ok((await page.locator('.ticket-information').innerText()).includes(ids.join(', ')));
  assert.match(await page.locator('.ticket-information').innerText(), /₹360/);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download ticket' }).click();
  const download = await downloadPromise;
  assert.match(download.suggestedFilename(), /^CineView-CV-.*\.png$/);
  if (screenshots) await download.saveAs(`${screenshots}/downloaded-ticket.png`);
  const calendarPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Add to calendar' }).click();
  const calendar = await calendarPromise;
  assert.match(calendar.suggestedFilename(), /\.ics$/);
  const contents = await readFile(await calendar.path(), 'utf8');
  assert.ok(contents.includes('CLASS:PRIVATE') && contents.includes('Ramayana'));
  assert.ok(contents.includes('DTSTART:') && contents.includes('No cinema admission'));
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printCalled = 'true';
    };
  });
  await page.getByRole('button', { name: 'Print ticket' }).click();
  assert.equal(await page.locator('body').getAttribute('data-print-called'), 'true');
  await screenshot('ticket');
  if (screenshots) await page.pdf({ path: `${screenshots}/print-ticket.pdf`, printBackground: true });

  await navigate('ticket.html');
  assert.equal(await page.locator('.ticket-list>a').count(), 1);
  await page.evaluate(() => {
    const key = 'cineview.bookings.v1';
    const bookings = JSON.parse(localStorage.getItem(key));
    const ticket = {
      ...bookings[0],
      id: 'CV-LEGACY',
      total: 12,
      currency: undefined,
      filmId: undefined,
      showKey: bookings[0].showKey.replace('ramayana|', 'last-horizon|'),
      film: 'The Last Horizon',
    };
    localStorage.setItem(key, JSON.stringify([...bookings, ticket]));
  });
  await navigate('ticket.html?id=CV-LEGACY');
  assert.match(await page.locator('.ticket-information').innerText(), /\$12\.00/);
  assert.equal(await page.getByRole('link', { name: 'Add to calendar' }).count(), 0);
  await page.goto(bookingUrl);
  for (const id of ids)
    assert.match(await page.locator(`#seat-number option[value="${id}"]`).textContent(), /booked/);

  for (const route of [
    'index.html',
    'movies.html',
    'movie-details.html?film=ramayana',
    'booking.html',
    'checkout.html',
    'ticket.html',
  ]) {
    await navigate(route);
    await page.locator('h1').first().waitFor();
    for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${route} overflows at ${width}px`,
      );
    }
  }
  await page.setViewportSize({ width: 844, height: 390 });
  await navigate('booking.html');
  await page.locator('#seat-number').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log(
    'Passed Indian catalog, official trailer embed, dated Mumbai showtimes and INR pricing, 168-seat keyboard fallback, draft reload, checkout, QR/PNG/printing, booked state, and 6 routes at 7 widths plus landscape.',
  );
} finally {
  await browser.close();
}
